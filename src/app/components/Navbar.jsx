'use client';

import { useAuth } from "@/hooks/useAuth";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from "next/navigation";
import {
  Stethoscope,
  CalendarClock,
  UsersRound,
  Home,
  LogIn,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/70">
      <div className="mx-auto max-w-6xl px-4 py-2.5 flex items-center justify-between gap-3">
        <Brand />
        <div className="hidden md:block w-[560px]">
          <NavTabsDesktop />
        </div>

        <div className="flex items-center gap-2">
          <AuthButton user={user} logout={logout} loading={loading} />
          <button
            onClick={() => setOpen(v => !v)}
            className="md:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 transition"
            aria-label={open ? 'ปิดเมนู' : 'เปิดเมนู'}
            aria-expanded={open}
            aria-controls="mobile-drawer"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <div
        className={cx(
          "md:hidden fixed inset-x-0 top-0 z-40 origin-top",
          open ? "pointer-events-auto" : "pointer-events-none"
        )}
      >
        <button
          className={cx(
            "fixed inset-0 bg-black/30 backdrop-blur-[1px] transition-opacity",
            open ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setOpen(false)}
          aria-label="ปิดเมนู"
        />

        <div
          id="mobile-drawer"
          role="dialog"
          aria-modal="true"
          className={cx(
            "relative mx-auto max-w-6xl px-4 w-full",
            "transition duration-200 ease-out",
            open ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
          )}
        >
          <div className="mt-2 bg-white shadow-xl rounded-2xl border border-gray-200 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-9 w-9 grid place-items-center rounded-2xl bg-emerald-50 border border-emerald-200 ring-1 ring-emerald-100">
                  <Stethoscope className="h-5 w-5 text-emerald-600" />
                </span>
                <div className="leading-tight">
                  <p className="text-base font-semibold text-gray-900">Telemedicine</p>
                  <p className="text-[11px] text-gray-500 -mt-0.5">By MediCare</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-xl border border-gray-300 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                aria-label="ปิดเมนู"
              >
                <X className="h-5 w-5 text-gray-700" />
              </button>
            </div>

            <hr className="border-gray-200" />

            <div className="py-1">
              <NavListMobile onNavigate={() => setOpen(false)} />
            </div>

            <div className="p-4">
              {user ? (
                <button
                  onClick={() => { logout(); setOpen(false); }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-4 py-3 text-base font-semibold text-white hover:bg-red-700 active:scale-[0.99] transition"
                >
                  <LogOut className="h-5 w-5" /> ออกจากระบบ
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-700 active:scale-[0.99] transition"
                >
                  <LogIn className="h-5 w-5" /> เข้าสู่ระบบ
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function Brand() {
  return (
    <Link
      href="/"
      className="group flex items-center gap-2"
      aria-label="กลับหน้าแรก MediCare"
    >
      <span className="h-9 w-9 grid place-items-center rounded-2xl bg-emerald-50 border border-emerald-200 ring-1 ring-emerald-100 group-hover:ring-emerald-200 transition">
        <Stethoscope className="h-5 w-5 text-emerald-600" />
      </span>
      <div className="leading-tight">
        <p className="text-lg font-semibold text-gray-900">Telemedicine</p>
        <p className="text-[11px] text-gray-500 -mt-0.5">By MediCare</p>
      </div>
    </Link>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin h-4 w-4"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"/>
    </svg>
  );
}

function AuthButton({ user, logout, loading }) {
  if (loading) {
    return (
      <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
        <Spinner /> กำลังโหลด
      </span>
    );
  }

  if (user) {
    const displayName = user.full_name || user.firstname || user.email;
    return (
      <button
        onClick={logout}
        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200 active:scale-[0.99] transition"
        aria-label="ออกจากระบบ"
      >
        <LogOut className="h-4 w-4" />
        <span className="max-w-[160px] truncate">{displayName}</span>
      </button>
    );
  }

  return (
    <Link
      href="/login"
      className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 active:scale-[0.99] transition"
      aria-label="เข้าสู่ระบบ"
    >
      <LogIn className="h-4 w-4" /> เข้าสู่ระบบ
    </Link>
  );
}

function NavTabsDesktop() {
  const pathname = usePathname();
  const tabs = [
    { href: '/', label: 'หน้าแรก', icon: Home },
    { href: '/doctors', label: 'ค้นหาแพทย์', icon: UsersRound },
    { href: '/appointments', label: 'นัดหมายของฉัน', icon: CalendarClock },
  ];

  return (
    <nav
      className="flex w-full gap-1 rounded-2xl border border-gray-200 bg-gray-50 p-1"
      aria-label="เมนูหลัก"
    >
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== '/' && pathname?.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cx(
              "flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm transition relative",
              active
                ? "bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-100"
                : "text-gray-700 hover:bg-white/80"
            )}
          >
            <Icon className={cx("h-4 w-4", active && "scale-110 transition")} />
            <span className="hidden sm:inline">{label}</span>
            <span
              className={cx(
                "pointer-events-none absolute -bottom-0.5 h-0.5 w-8 rounded-full bg-emerald-500 transition",
                active ? "opacity-100" : "opacity-0"
              )}
            />
          </Link>
        );
      })}
    </nav>
  );
}

function NavListMobile({ onNavigate }) {
  const pathname = usePathname();
  const tabs = [
    { href: '/', label: 'หน้าแรก' },
    { href: '/doctors', label: 'ค้นหาแพทย์' },
    { href: '/appointments', label: 'นัดหมายของฉัน' },
  ];

  return (
    <nav aria-label="เมนูหลัก (มือถือ)">
      <ul className="flex flex-col divide-y divide-gray-100">
        {tabs.map(({ href, label }) => {
          const active = pathname === href || (href !== '/' && pathname?.startsWith(href));
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  "block w-full px-4 py-3 text-base transition",
                  active
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-gray-800 hover:bg-gray-50"
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
