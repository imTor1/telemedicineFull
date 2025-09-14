"use client";
import { useState } from "react";
import {
  CalendarClock,
  Trash2,
  ChevronDown,
  Hospital,
  Video,
  MapPin,
  ClipboardList,
  Phone,
  ShieldCheck,
  FileText,
  CalendarCheck2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

function formatDateTime(isoString) {
  if (!isoString) return "ไม่มีข้อมูลเวลา";
  try {
    return new Date(isoString).toLocaleString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return isoString;
  }
}

/* ---------- สถานะ: normalize + label ไทย ---------- */
const norm = (v) => {
  const s = (v ?? "").trim().toLowerCase();
  return s === "cancelled" ? "canceled" : s;
};

const STATUS_LABEL_TH = {
  pending: "รอการยืนยัน",
  confirmed: "ยืนยันแล้ว",
  completed: "เสร็จสิ้นแล้ว",
  canceled: "ยกเลิกแล้ว",
};

/* ---------- style ต่อสถานะ (สี/ไอคอน) ---------- */
const STATUS_STYLE = {
  pending: {
    wrapRing: "ring-amber-100",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    Icon: AlertCircle,
  },
  confirmed: {
    wrapRing: "ring-emerald-100",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    Icon: CalendarCheck2,
  },
  completed: {
    wrapRing: "ring-gray-100",
    badge: "bg-gray-50 text-gray-600 border-gray-200",
    dot: "bg-gray-400",
    Icon: CheckCircle2,
  },
  canceled: {
    wrapRing: "ring-rose-100",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
    Icon: CalendarClock,
  },
};

export default function AppointmentCard({ appointment: a, onCancel }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const statusKey = norm(a.status); // รับอังกฤษจาก API แล้ว normalize
  const statusLabel = a.statusDisplay || STATUS_LABEL_TH[statusKey] || a.status;
  const S = STATUS_STYLE[statusKey] ?? STATUS_STYLE.confirmed;

  const INSURANCE_LABELS = {
    self: "ชำระเงินเอง",
    universal: "บัตรทอง / หลักประกันสุขภาพแห่งชาติ",
    social: "ประกันสังคม",
    private: "ประกันเอกชน",
  };

  const detailItems = [
    {
      icon: a.visitType === "video" ? Video : Hospital,
      label: "รูปแบบ",
      value: a.visitType === "video" ? "วิดีโอคอล" : "ไปที่โรงพยาบาล",
    },
    {
      icon: MapPin,
      label: "สถานที่",
      value: [a.hospital, a.location].filter(Boolean).join(" • ") || "-",
    },
    { icon: Phone, label: "เบอร์ติดต่อ", value: a.phoneNumber || "-" },
    { icon: ClipboardList, label: "อาการเบื้องต้น", value: a.symptoms || "-" },
    {
      icon: ShieldCheck,
      label: "สิทธิ์การรักษา",
      value:
        `${INSURANCE_LABELS[a.insurance] ?? "-"}${
          a.policyId ? ` (${a.policyId})` : ""
        }`,
    },
    ...(a.notes ? [{ icon: FileText, label: "ข้อมูลเพิ่มเติม", value: a.notes }] : []),
  ];

  const canCancel = statusKey !== "completed" && statusKey !== "canceled";

  return (
    <div
      className={`relative rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all ring-1 ${S.wrapRing}`}
    >
      <div className="absolute bottom-3 right-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${S.badge}`}
        >
          <S.Icon className="h-4 w-5" />
          {statusLabel}
        </span>
      </div>

      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-900 truncate">{a.doctorName}</p>
          <p className="text-sm text-emerald-700">{a.specialty}</p>
          <p className="mt-1 text-sm text-gray-600 flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${S.dot}`} />
            {formatDateTime(a.datetime)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {canCancel && (
            <button
              onClick={() => onCancel(a.id)}
              className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
              aria-label="ยกเลิกนัดหมาย"
              title="ยกเลิกนัดหมาย"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-expanded={isExpanded}
            aria-label="สลับแสดงรายละเอียด"
            title="รายละเอียด"
          >
            <ChevronDown
              className={`h-5 w-5 transition-transform ${isExpanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
          <h4 className="font-medium text-sm text-gray-800">รายละเอียดการนัดหมาย</h4>
          {detailItems.map((item) => (
            <div key={item.label} className="flex items-start gap-3 text-sm">
              <item.icon className="h-4 w-4 mt-0.5 shrink-0 text-gray-500" />
              <div className="min-w-0">
                <p className="text-gray-500">{item.label}</p>
                <p className="text-gray-800 break-words">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
