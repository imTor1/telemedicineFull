"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, CalendarClock, Hospital, MapPin } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import BookingDialog from "../components/BookingDialog";

const SPECIALTIES = [
  "ทั้งหมด",
  "อายุรแพทย์",
  "กุมารเวช",
  "กระดูกและข้อ",
  "สูตินรีเวช",
  "ตา",
  "ผิวหนัง",
];

function formatThai(dtStr) {
  try {
    const dObj = new Date(dtStr);
    if (!isNaN(dObj.getTime())) {
      return dObj.toLocaleString("th-TH", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    }
  } catch {}
  return dtStr;
}

function normalizeDoctor(d) {
  const name = [d.title, d.first_name, d.last_name].filter(Boolean).join(" ").trim();
  const rawSlots = Array.isArray(d.slots) ? d.slots : [];
  const slots = rawSlots.flatMap((slot) =>
    Array.isArray(slot?.times) ? slot.times.map((t) => `${slot.date} ${t}`) : []
  );

  return {
    id: d.id,
    name: name || "-",
    specialty: d.specialty,
    rating: Number(d.rating ?? 0),
    hospital: d.hospital,
    location: d.location,
    slots,
  };
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [specialty, setSpecialty] = useState("ทั้งหมด");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState({});
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/doctor`);
        const data = await res.json();
        const list = Array.isArray(data?.doctors) ? data.doctors : [];
        setDoctors(list.map(normalizeDoctor));
      } catch (e) {
        setError("ไม่สามารถดึงข้อมูลแพทย์ได้");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSelectSlot = (doctorId, slot) => {
    setSelectedSlots((prev) => ({
      ...prev,
      [doctorId]: prev[doctorId] === slot ? "" : slot,
    }));
  };

  const handleOpenDialog = (doctor) => {
    if (!user) {
      router.push("/login");
      return;
    }
    const slot = selectedSlots[doctor.id];
    if (!slot) return;
    setSelectedDoctor({ ...doctor });
    setDialogOpen(true);
  };

  const handleConfirmBooking = async (payload) => {
    try {
      const res = await fetch("/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          doctorId: payload.doctorId,
          specialty: payload.specialty,
          datetime: payload.datetime,
          visitType: payload.visitType,
          phoneNumber: payload.phoneNumber,
          symptoms: payload.symptoms,
          insurance: payload.insurance,
          policyId: payload.policyId ?? null,
          notes: payload.notes ?? null,
          hospital: payload.hospital ?? null,
          location: payload.location ?? null,
        }),
      });
      const data = await res.json();
       if (res.status === 200) {
        router.push("/appointments");
        return;
      }
      if (!res.ok) {
        throw new Error(data?.error || "จองคิวไม่สำเร็จ");
      }
      
      setDialogOpen(false);
      setSelectedSlots((prev) => {
        const copy = { ...prev };
        delete copy[payload.doctorId];
        return copy;
      });
    } catch (err) {
      console.error(err);
      alert(err.message || "เกิดข้อผิดพลาดในการจองคิว");
    }
  };

  const filteredDoctors = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return doctors.filter((d) => {
      const matchesKeyword =
        !kw || d.name.toLowerCase().includes(kw) || d.hospital.toLowerCase().includes(kw);
      const matchesSpecialty = specialty === "ทั้งหมด" || d.specialty === specialty;
      return matchesKeyword && matchesSpecialty;
    });
  }, [doctors, keyword, specialty]);

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800">ค้นหาแพทย์</h1>
        <p className="mt-1 text-gray-600">ค้นหาและนัดหมายแพทย์ผู้เชี่ยวชาญใกล้บ้านคุณ</p>

        <div className="mt-6 p-4 rounded-2xl border border-gray-200 bg-white shadow-sm">
          <form className="grid gap-3 md:grid-cols-12" onSubmit={(e) => e.preventDefault()}>
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="ค้นหาชื่อแพทย์, โรงพยาบาล..."
              className="md:col-span-7 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400"
            />
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="md:col-span-3 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400"
            >
              {SPECIALTIES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              type="submit"
              className="md:col-span-2 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-sm font-semibold hover:bg-emerald-700 transition-colors"
            >
              <Search className="h-4 w-4" /> ค้นหา
            </button>
          </form>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="flex mt-2.5 justify-center min-h-screen bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08),transparent_50%)]">
              <div className="relative h-14 w-14">
                <div className="absolute inset-0 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin"></div>
                <div className="absolute inset-2 rounded-full bg-emerald-600"></div>
              </div>
            </div>
          ) : error ? (
            <p className="text-center text-red-600 py-10">{error}</p>
          ) : filteredDoctors.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDoctors.map((d) => {
                const selectedSlot = selectedSlots[d.id] || "";
                return (
                  <article
                    key={d.id}
                    className="group rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition flex flex-col"
                  >
                    <header className="flex items-start justify-between gap-3 p-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 group-hover:text-emerald-600 transition">
                          {d.name}
                        </h3>
                        <p className="text-sm text-gray-500">{d.specialty}</p>
                      </div>
                      <span className="inline-flex items-center rounded-full bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-1 border border-amber-200">
                        ★ {d.rating}
                      </span>
                    </header>

                    <div className="px-4 space-y-2 text-sm text-gray-600 flex-grow">
                      <p className="flex items-center gap-2">
                        <Hospital className="h-4 w-4 text-emerald-600" />
                        {d.hospital}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-emerald-600" />
                        {d.location}
                      </p>
                    </div>

                    <div className="mt-4 px-4 space-y-2">
                      <p className="text-xs text-gray-500">เลือกเวลานัด</p>
                      <div className="flex flex-wrap gap-2">
                        {d.slots.length > 0 ? (
                          d.slots.slice(0, 4).map((s, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSelectSlot(d.id, s)}
                              className={`rounded-lg border px-2.5 py-1.5 text-xs transition ${
                                selectedSlot === s
                                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                                  : "border-gray-300 hover:border-emerald-400 hover:bg-emerald-50"
                              }`}
                            >
                              <CalendarClock className="h-3.5 w-3.5 inline" /> {formatThai(s)}
                            </button>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400">ยังไม่มีคิวว่าง</span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 p-4">
                      <button
                        onClick={() => handleOpenDialog(d)}
                        disabled={!selectedSlot || authLoading}
                        className="w-full rounded-xl bg-emerald-600 text-white px-3 py-2 text-sm font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
                      >
                        จองนัด
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-10">ไม่พบข้อมูลแพทย์ที่ตรงกับเงื่อนไข</p>
          )}
        </div>
      </main>

      <BookingDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        doctor={selectedDoctor}
        initialSlot={selectedDoctor ? selectedSlots[selectedDoctor.id] : ""}
        onConfirm={handleConfirmBooking}
      />
    </div>
  );
}
