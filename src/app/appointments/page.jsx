"use client";

import React, { useEffect, useMemo, useState, Suspense } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { LogIn } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

function buildDoctorName({ title, first_name, last_name }) {
  return [title, first_name, last_name].filter(Boolean).join(" ").trim();
}

const STATUS_EN = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  COMPLETED: "completed",
  CANCELED: "canceled",
};

const STATUS_THAI = {
  pending: "รอการยืนยัน",
  confirmed: "ยืนยันแล้ว",
  completed: "เสร็จสิ้นแล้ว",
  canceled: "ยกเลิกแล้ว",
};

const norm = (v) => {
  const s = (v ?? "").trim().toLowerCase();
  if (s === "cancelled") return STATUS_EN.CANCELED;
  return s;
};

function mapApiAppointment(a) {
  const iso = a.appointment_datetime;
  const dtMs = new Date(iso).getTime() + 7 * 60 * 60 * 1000;
  const isoPlus7 = new Date(dtMs).toISOString().replace("Z", "+07:00");

  const statusKey = norm(a.status);
  return {
    id: a.id,
    doctorName: buildDoctorName(a),
    specialty: a.specialty || a.doctor_specialty || "",
    datetime: isoPlus7,
    status: statusKey,
    statusDisplay: STATUS_THAI[statusKey] ?? a.status,
    visitType: a.visit_type,
    hospital: a.hospital,
    location: a.location,
    phoneNumber: a.phone_number,
    symptoms: a.symptoms,
    insurance: a.insurance,
    policyId: a.policy_id ?? null,
    notes: a.notes ?? "",
  };
}

const AppointmentCard = dynamic(() => import("@/app/components/AppointmentCard"), {
  ssr: false,
  loading: () => (
    <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-8" />
  ),
});

function LoadingSkeleton() {
  return (
    <div className="mt-6 grid gap-4">
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-8 animate-pulse"
        />
      ))}
    </div>
  );
}

function NotLoggedInState() {
  return (
    <div className="mt-6 rounded-2xl border-2 border-dashed border-gray-200 bg-white p-8 text-center">
      <p className="text-gray-600 mb-3">กรุณาเข้าสู่ระบบเพื่อดูและจัดการนัดหมายของคุณ</p>
      <Link
        href="/login"
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 transition"
      >
        <LogIn className="h-4 w-4" />
        เข้าสู่ระบบ
      </Link>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-6 rounded-2xl border-2 border-dashed border-gray-200 bg-white p-8 text-center">
      <p className="text-gray-600">ยังไม่มีนัดหมาย</p>
      <Link
        href="/doctors"
        className="inline-flex items-center gap-1 text-sm text-emerald-700 hover:underline"
      >
        ค้นหาแพทย์เพื่อเริ่มจองนัดหมาย
      </Link>
    </div>
  );
}

export default function AppointmentsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(`/api/appointment?userId=${user.id}`, { cache: "no-store" });
        if (res.status === 401) {
          router.push(`/login?next=/appointments`);
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || "โหลดนัดหมายไม่สำเร็จ");

        const list = Array.isArray(data?.appointment) ? data.appointment : [];
        const mapped = list.map(mapApiAppointment);
        if (mounted) setAppointments(mapped);
      } catch (e) {
        if (mounted) setError(e.message || "เกิดข้อผิดพลาด");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [user?.id, router]);

  const handleCancel = async (id) => {
    const target = appointments.find((x) => x.id === id);
    const doctor = target?.doctorName ? `กับ ${target.doctorName}` : "";
    const when = target?.datetime
      ? `ในวันที่ ${new Date(target.datetime).toLocaleString("th-TH", {
          dateStyle: "medium",
          timeStyle: "short",
        })}`
      : "";

    const ok = window.confirm(`ยืนยันการยกเลิกนัดหมาย${doctor} ${when} ?`);
    if (!ok) return;

    const prev = appointments;

    //  
    setAppointments((arr) =>
      arr.map((x) =>
        x.id === id
          ? {
              ...x,
              status: STATUS_EN.CANCELED,
              statusDisplay: STATUS_THAI.canceled,
            }
          : x
      )
    );

    try {
      const res = await fetch(`/api/appointment/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: STATUS_EN.CANCELED,
          userId: user.id
         }),
      });

      if (res.status === 401) {
        alert("โปรดเข้าสู่ระบบก่อนทำรายการ");
        router.push(`/login?next=/appointments`);
        setAppointments(prev);
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "ยกเลิกไม่สำเร็จ");
      }

      alert("ยกเลิกนัดหมายสำเร็จ");
    } catch (err) {
      // rollback
      setAppointments(prev);
      alert(err.message || "เกิดข้อผิดพลาดในการยกเลิกนัดหมาย");
    }
  };

  /* ---- grouping & tabs ---- */
  const groups = useMemo(() => {
    const now = Date.now();
    const g = {
      upcoming: [],
      confirmed: [],
      pending: [],
      canceled: [],
      completed: [],
      all: [],
    };

    for (const a of appointments) {
      const t = new Date(a.datetime).getTime();
      const st = norm(a.status);

      if (st === STATUS_EN.CANCELED) g.canceled.push(a);
      else if (st === STATUS_EN.COMPLETED) g.completed.push(a);
      else if (st === STATUS_EN.CONFIRMED) g.confirmed.push(a);
      else if (st === STATUS_EN.PENDING) g.pending.push(a);

      if ((st === STATUS_EN.CONFIRMED || st === STATUS_EN.PENDING) && t >= now) {
        g.upcoming.push(a);
      }

      g.all.push(a);
    }

    const sortByTimeAsc = (arr) =>
      arr.sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());
    const sortByTimeDesc = (arr) =>
      arr.sort((a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime());

    sortByTimeAsc(g.upcoming);
    sortByTimeAsc(g.confirmed);
    sortByTimeAsc(g.pending);
    sortByTimeDesc(g.canceled);
    sortByTimeDesc(g.completed);
    sortByTimeDesc(g.all);

    return g;
  }, [appointments]);

  const counts = useMemo(
    () => ({
      upcoming: groups.upcoming.length,
      confirmed: groups.confirmed.length,
      pending: groups.pending.length,
      canceled: groups.canceled.length,
      completed: groups.completed.length,
      all: groups.all.length,
    }),
    [groups]
  );

  const filtered = useMemo(() => {
    switch (activeTab) {
      case "pending":
        return groups.pending;
      case "confirmed":
        return groups.confirmed;
      case "upcoming":
        return groups.upcoming;
      case "canceled":
        return groups.canceled;
      case "all":
      default:
        return groups.all;
    }
  }, [activeTab, groups]);

  /* ---- render content ---- */
  const content = useMemo(() => {
    if (authLoading) return <p className="mt-6 text-center text-gray-500">กำลังตรวจสอบสิทธิ์...</p>;
    if (!user) return <NotLoggedInState />;
    if (loading) return <LoadingSkeleton />;
    if (error) {
      return (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      );
    }
    if (!appointments || appointments.length === 0) return <EmptyState />;

    const tabs = [
      { key: "upcoming", label: "กำลังจะมาถึง", count: counts.upcoming },
      { key: "confirmed", label: "ยืนยันแล้ว", count: counts.confirmed },
      { key: "pending", label: "รอการยืนยัน", count: counts.pending },
      { key: "canceled", label: "ยกเลิกแล้ว", count: counts.canceled },
      { key: "all", label: "ทั้งหมด", count: counts.all },
    ];

    return (
      <>
        <div
          className="mt-6 inline-flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1"
          role="tablist"
          aria-label="ตัวกรองนัดหมาย"
        >
          {tabs.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.key)}
                className={[
                  "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                  active
                    ? "bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-100"
                    : "text-gray-700 hover:bg-white/70",
                ].join(" ")}
              >
                <span>{t.label}</span>
                <span className={active ? "text-emerald-700" : "text-gray-500"}>
                  ({t.count})
                </span>
              </button>
            );
          })}
        </div>

        <Suspense fallback={<LoadingSkeleton />}>
          <div className="mt-4 grid gap-4">
            {filtered.length > 0 ? (
              filtered.map((a, index) => (
                <AppointmentCard
                  key={`${a.id}-${index}-${a.datetime}`}
                  appointment={a}
                  onCancel={handleCancel}
                />
              ))
            ) : (
              <div className="mt-6 rounded-2xl border-2 border-dashed border-gray-200 bg-white p-8 text-center">
                <p className="text-gray-600">ไม่มีนัดหมายในหมวดหมู่นี้</p>
              </div>
            )}
          </div>
        </Suspense>
      </>
    );
  }, [authLoading, user, loading, error, appointments, activeTab, counts, filtered]);

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl md:text-3xl font-bold">นัดหมายของฉัน</h1>
        {content}
      </main>
    </div>
  );
}
