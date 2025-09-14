"use client";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  User as UserIcon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  MapPin,
  UserCheck,
  ShieldCheck,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  // form states
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [birthday, setBirthday] = useState(""); // YYYY-MM-DD
  const [address, setAddress] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);
  const [error, setError] = useState(null);

  const emailValid = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    [email]
  );
  const pwValid = password.length >= 8;
  const phoneValid = phone === "" || /^[0-9+\-\s]{8,15}$/.test(phone);

  const formValid =
    firstname.trim() !== "" &&
    lastname.trim() !== "" &&
    emailValid &&
    pwValid &&
    phoneValid;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formValid || loading) return;

    setLoading(true);
    setError(null);
    setOk(false);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstname: firstname.trim(),
          lastname: lastname.trim(),
          email: email.trim().toLowerCase(),
          password,
          phone: phone,
          gender: gender,
          birthday: birthday,
          address: address,
          role: "patient",
        }),
      });

      const data = await res.json();

      if (res.ok && data?.ok) {
        setOk(true);
        setTimeout(() => router.push("/login"), 900);
      } else {
        setError(data?.error || "Register failed");
      }
    } catch (err) {
      setError(err?.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.08),transparent_45%)] grid place-items-center">
      <main className="w-full max-w-md px-4">
        <div className="text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">สมัครสมาชิก</h1>
          <p className="mt-2 text-gray-600">สร้างบัญชีเพื่อจองนัดและจัดการข้อมูลของคุณ</p>
        </div>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} noValidate>
            {/* Firstname */}
            <label className="block text-sm font-medium text-gray-700" htmlFor="firstname">
              ชื่อจริง
            </label>
            <div className="mt-1 relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                id="firstname"
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
                required
                autoComplete="given-name"
                className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400"
                placeholder="ชื่อ"
              />
            </div>

            {/* Lastname */}
            <label className="block mt-4 text-sm font-medium text-gray-700" htmlFor="lastname">
              นามสกุล
            </label>
            <div className="mt-1 relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                id="lastname"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
                required
                autoComplete="family-name"
                className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400"
                placeholder="นามสกุล"
              />
            </div>

            {/* Email */}
            <label className="block mt-4 text-sm font-medium text-gray-700" htmlFor="email">
              อีเมล
            </label>
            <div className="mt-1 relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400"
                placeholder="you@example.com"
              />
            </div>
            {!emailValid && email !== "" && (
              <p className="mt-1 text-xs text-red-600">รูปแบบอีเมลไม่ถูกต้อง</p>
            )}

            {/* Password */}
            <label className="block mt-4 text-sm font-medium text-gray-700" htmlFor="password">
              รหัสผ่าน
            </label>
            <div className="mt-1 relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                id="password"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-10 py-2 text-sm outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400"
                placeholder="อย่างน้อย 8 ตัวอักษร"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-500 hover:bg-gray-100"
                aria-label={showPw ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {!pwValid && password !== "" && (
              <p className="mt-1 text-xs text-red-600">รหัสผ่านอย่างน้อย 8 ตัว</p>
            )}

            {/* Phone */}
            <label className="block mt-4 text-sm font-medium text-gray-700" htmlFor="phone">
              เบอร์โทร (ไม่บังคับ)
            </label>
            <div className="mt-1 relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                id="phone"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400"
                placeholder="เช่น 0812345678"
              />
            </div>
            {!phoneValid && (
              <p className="mt-1 text-xs text-red-600">กรอกเบอร์โทรให้ถูกต้อง</p>
            )}

            {/* Gender */}
            <label className="block mt-4 text-sm font-medium text-gray-700" htmlFor="gender">
              เพศ (ไม่บังคับ)
            </label>
            <div className="mt-1 relative">
              <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400"
              >
                <option value="">ไม่ระบุ</option>
                <option value="male">ชาย</option>
                <option value="female">หญิง</option>
                <option value="other">อื่น ๆ</option>
              </select>
            </div>

            {/* Birthday */}
            <label className="block mt-4 text-sm font-medium text-gray-700" htmlFor="birthday">
              วันเกิด (ไม่บังคับ)
            </label>
            <div className="mt-1">
              <input
                id="birthday"
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400"
              />
            </div>

            {/* Address */}
            <label className="block mt-4 text-sm font-medium text-gray-700" htmlFor="address">
              ที่อยู่ (ไม่บังคับ)
            </label>
            <div className="mt-1 relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <textarea
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400"
                placeholder="บ้านเลขที่ / ถนน / เขต / จังหวัด / รหัสไปรษณีย์"
              />
            </div>

            {/* Error / Success */}
            {error && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <ShieldCheck className="h-4 w-4 rotate-45" /> {error}
              </div>
            )}
            {ok && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                <ShieldCheck className="h-4 w-4" /> สมัครสำเร็จ กำลังพาไปหน้าเข้าสู่ระบบ...
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={!formValid || loading}
              aria-busy={loading}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              ) : (
                <UserIcon className="h-4 w-4" />
              )}
              สมัครสมาชิก
            </button>

            <div className="mt-4 flex items-center justify-end text-xs text-gray-600">
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
              >
                มีบัญชีแล้ว? ไปหน้าเข้าสู่ระบบ
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
