"use client";
import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const emailValid = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    [email]
  );
  const pwValid = password.length >= 4;

  const handleSubmitLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");

    try {
      setLoading(true);

      const res = await fetch(`/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const data = await res.json().catch(() => undefined);
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "เข้าสู่ระบบไม่สำเร็จ");
      }

      location.assign("/");

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "string"
          ? error
          : "เกิดข้อผิดพลาด กรุณาลองใหม่";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.08),transparent_45%)] grid place-items-center">
      <main className="w-full max-w-md px-4">
        <div className="text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            เข้าสู่ระบบ
          </h1>
          <p className="mt-2 text-gray-600">
            ลงชื่อเข้าใช้เพื่อจองนัดและดูรายการนัดหมายของคุณ
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmitLogin} noValidate>
            {/* Email */}
            <label className="block text-sm font-medium text-gray-700" htmlFor="email">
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
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={4}
                required
                className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-10 py-2 text-sm outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400"
                placeholder="อย่างน้อย 4 ตัวอักษร"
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

            {/* Error */}
            {error && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <ShieldCheck className="h-4 w-4 rotate-45" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={!emailValid || !pwValid || loading}
              aria-busy={loading}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              เข้าสู่ระบบ
            </button>

            {/* Register */}
            <div className="mt-4 flex items-center justify-end text-xs text-gray-600">
              <Link href="/register" className="inline-flex items-center gap-1 hover:underline">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                สมัครสมาชิกใหม่
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
