import { NextResponse } from "next/server";
export const runtime = "nodejs";

export async function POST() {
  const res = NextResponse.json({ ok: true, message: "Logout success" });
  res.cookies.delete("token", { path: "/" });

  return res;
}
