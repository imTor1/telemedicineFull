import { NextResponse } from "next/server";
import { pool } from "../../../../lib/db";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const body = await req.json();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "โปรดเข้าสู่ระบบก่อนทำการจอง" }, { status: 401 });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return NextResponse.json({ error: "Token ไม่ถูกต้อง" }, { status: 403 });
    }
    
    const userId = decoded.id;
    const {
      doctorId,
      specialty,
      datetime,
      visitType,
      phoneNumber,
      symptoms,
      insurance,
      policyId,
      notes,
      hospital,
      location,
    } = body;

    const [result] = await pool.execute(
      `INSERT INTO appointments 
        (user_id, doctor_id, specialty, appointment_datetime, status, visit_type, hospital, location, phone_number, symptoms, insurance, policy_id, notes)
       VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        doctorId,
        specialty,
        datetime,
        visitType,
        hospital || null,
        location || null,
        phoneNumber,
        symptoms,
        insurance,
        policyId || null,
        notes || null,
      ]
    );

    return NextResponse.json({
      ok: true,
      appointmentId: result.insertId,
      message: "จองนัดหมายสำเร็จ",
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}


export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const [appointment] = await pool.execute(
      `SELECT 
        a.id,
        a.specialty,
        a.appointment_datetime,
        a.status,
        a.visit_type,
        a.hospital,
        a.location,
        a.phone_number,
        a.symptoms,
        a.insurance,
        a.policy_id,
        a.notes,
        d.title AS title,
        d.first_name AS first_name,
        d.last_name AS last_name,
        d.specialty AS doctor_specialty
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.user_id = ?
      ORDER BY a.appointment_datetime DESC`,
      [userId]
    );

    return NextResponse.json({ ok: true, appointment }, { status: 200 });
  } catch (err) {
    console.error("GET error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
