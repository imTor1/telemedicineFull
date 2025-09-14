// src/app/api/doctors/route.ts
import { NextResponse } from "next/server";
import { pool } from "../../../../lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [rows] = await pool.execute(
      `SELECT *
       FROM doctors
       ORDER BY id DESC`
    );

    return NextResponse.json({ ok: true, doctors: rows }, { status: 200 });
  } catch (err) {
    console.error("GET /api/doctors error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
