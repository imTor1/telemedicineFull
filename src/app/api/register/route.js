import { NextResponse } from "next/server";
import { pool } from "../../../../lib/db";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

export async function POST(req) {
  try {
const text = await req.text();
if (!text) {
  return NextResponse.json({ ok: false, error: "Empty request body" }, { status: 400 });
}
    const body = JSON.parse(text);
    const {
      email,
      password,
      firstname,
      lastname,
      phone,
      gender,
      birthday,
      address,
      role,
    } = body;

    const age = calculateAge(birthday);
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.execute(
      `INSERT INTO users
       (email, password, firstname, lastname, phone, gender,age, birthday, address, role, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        email,
        hashedPassword,
        firstname,
        lastname,
        phone,
        gender,
        age,
        birthday,
        address,
        role,
      ]
    );

    return NextResponse.json({ ok: true, message: "User registered" }, { status: 201 });
  } catch (error) {
    console.error("POST register error:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}


function calculateAge(birthday) {
  const birthDate = new Date(birthday);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  const dayDiff = today.getDate() - birthDate.getDate();
  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age--;
  }

  return age;
}