"use client";
import React, { useEffect, useMemo, useState } from "react";
import { CalendarClock, Hospital, MapPin, Video, AlertCircle, X } from "lucide-react";

function groupSlotsByDate(slots = []) {
  const grouped = {};
  slots.forEach((s) => {
    const [date, time] = s.split(" ");
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(time);
  });
  return grouped;
}

function formatThaiDate(dateStr) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("th-TH", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export default function BookingDialog({ open, onClose, doctor, initialSlot, onConfirm }) {
  const todayISO = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [visitType, setVisitType] = useState("video");
  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState("09:00");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [insurance, setInsurance] = useState("self");
  const [policyId, setPolicyId] = useState("");
  const [notes, setNotes] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState(null);

  const slotsByDate = useMemo(() => groupSlotsByDate(doctor?.slots || []), [doctor]);

  useEffect(() => {
    if (!open || !doctor) return;

    let initDate = todayISO;
    let initTime = "09:00";

    if (initialSlot) {
      const [d, t] = initialSlot.split(" ");
      if (slotsByDate[d]?.includes(t)) {
        initDate = d;
        initTime = t;
      }
    } else if (doctor.slots?.length > 0) {
      const [d, t] = doctor.slots[0].split(" ");
      initDate = d;
      initTime = t;
    }

    setDate(initDate);
    setTime(initTime);
    setVisitType("video");
    setPhoneNumber("");
    setSymptoms("");
    setInsurance("self");
    setPolicyId("");
    setNotes("");
    setAgree(false);
    setError(null);
  }, [open, doctor, initialSlot, slotsByDate, todayISO]);

  if (!open || !doctor) return null;

  const availableDates = Object.keys(slotsByDate);
  const availableTimes = slotsByDate[date] || [];

  const handleConfirm = () => {

    if(!phoneNumber && !symptoms && !insurance){
       return setError("กรอกข้อมูลให้ครบถ้วน");
    }

    if (!/^[0-9+\-\s]{8,}$/.test(phoneNumber)) {
      return setError("กรุณากรอกเบอร์โทรให้ถูกต้อง");
    }
    if (!symptoms || symptoms.length < 5) {
      return setError("กรุณาระบุอาการอย่างน้อย 5 อักษร");
    }
    if (insurance !== "self" && policyId.trim().length < 3) {
      return setError("กรุณากรอกเลขกรมธรรม์/สิทธิ์ประกัน");
    }
    if (!agree) {
      return setError("กรุณายอมรับเงื่อนไขการรักษา");
    }

    setError(null);
    const payload = {
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: String(doctor.specialty),
      datetime: `${date}T${time}:00`,
      visitType,
      phoneNumber,
      symptoms,
      insurance,
      policyId: insurance === "self" ? undefined : policyId,
      notes: notes || undefined,
      hospital: doctor.hospital,
      location: doctor.location,
    };
    onConfirm(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4 py-6">
      <div className="w-full sm:max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-lg border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-gray">
          <div className="min-w-0">
            <p className="text-xs text-gray-500">จองคิวพบแพทย์</p>
            <h3 className="text-lg font-semibold text-gray-800">
              {doctor.name} • {doctor.specialty}
            </h3>
            <p className="text-sm text-gray-600 flex items-center gap-1">
              <MapPin className="h-4 w-4 text-emerald-600" /> {doctor.hospital}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 transition" aria-label="close">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-6 overflow-y-auto text-sm text-gray-700">
          <div>
            <label className="block text-sm font-medium text-gray-800">รูปแบบการพบแพทย์</label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                onClick={() => setVisitType("video")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 font-medium transition ${
                  visitType === "video"
                    ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                    : "border-gray-300 hover:bg-gray-50"
                }`}
              >
                <Video className="h-4 w-4" /> วิดีโอคอล
              </button>
              <button
                onClick={() => setVisitType("onsite")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 font-medium transition ${
                  visitType === "onsite"
                    ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                    : "border-gray-300 hover:bg-gray-50"
                }`}
              >
                <Hospital className="h-4 w-4" /> ไปที่โรงพยาบาล
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-emerald-600" /> เลือกวันและเวลา
            </label>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  const firstTime = slotsByDate[e.target.value]?.[0];
                  if (firstTime) setTime(firstTime);
                }}
                className="rounded-xl border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400"
              >
                {Object.keys(slotsByDate).map((d) => (
                  <option key={d} value={d}>
                    {formatThaiDate(d)}
                  </option>
                ))}
              </select>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400"
              >
                {(slotsByDate[date] || []).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800">อาการเบื้องต้น</label>
            <input
              placeholder="อาการเบื้องต้น"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800">ข้อมูลการติดต่อ</label>
            <input
              inputMode="tel"
              placeholder="เบอร์โทรติดต่อกลับ"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800">
              สิทธิ์การรักษาและข้อมูลเพิ่มเติม
            </label>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={insurance}
                onChange={(e) => setInsurance(e.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400"
              >
                <option value="self">ชำระเงินเอง</option>
                <option value="universal">บัตรทอง/สิทธิ์หลักประกันสุขภาพ</option>
                <option value="social">ประกันสังคม</option>
                <option value="private">ประกันเอกชน</option>
              </select>
              {insurance !== "self" && (
                <input
                  placeholder="เลขที่สิทธิ์/กรมธรรม์"
                  value={policyId}
                  onChange={(e) => setPolicyId(e.target.value)}
                  className="rounded-xl border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400"
                />
              )}
            </div>
            <textarea
              placeholder="ข้อมูลเพิ่มเติม เช่น แพ้ยา ประวัติการรักษา"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 min-h-[80px] focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400"
            />
          </div>

          <label className="flex items-start gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              className="mt-1 rounded border-gray-300"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
            />
            <span>
              ฉันยอมรับให้มีการใช้ข้อมูลส่วนบุคคลเพื่อการรักษาพยาบาล และยินยอมตาม{" "}
              <a href="#" className="text-emerald-700 underline" onClick={(e) => e.preventDefault()}>
                ข้อกำหนดการบริการ
              </a>
            </span>
          </label>

          {error && (
            <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 flex gap-2">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 px-6 py-4 bg-gray">
          <button onClick={onClose} className="rounded-xl border border-gray-300 bg-white px-5 py-2 text-sm font-medium hover:bg-gray-100">
            ยกเลิก
          </button>
          <button
            onClick={handleConfirm}
            disabled={!agree}
            className="w-full gap-2 rounded-xl bg-emerald-600 text-white px-3 py-2 text-sm font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
          >
            ยืนยันการจอง
          </button>
        </div>
      </div>
    </div>
  );
}
