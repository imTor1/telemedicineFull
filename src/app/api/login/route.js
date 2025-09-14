import { NextResponse } from "next/server";
export const runtime = "nodejs";
import bcrypt from "bcryptjs";
import { pool } from "../../../../lib/db";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const text = await req.text();
    if (!text) {
      return NextResponse.json({ ok: false, error: "Empty body" }, { status: 400 });
    }
    const { email, password } = JSON.parse(text);

    if (!email || !password) {
      return NextResponse.json({ ok: false, error: "Email & password required" }, { status: 400 });
    }

    const [rows] = await pool.execute(
      `SELECT * FROM users WHERE email = ? LIMIT 1`,
      [email.trim().toLowerCase()]
    );
    const user = Array.isArray(rows) ? rows[0] : null;

    if (!user) {
      return NextResponse.json({ ok: false, error: "Emails password required" }, { status: 401 });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return NextResponse.json({ ok: false, error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" }, { status: 401 });
    }


    const token = jwt.sign({ id: user.id, email: user.email, firstname: user.firstname, role: user.role}, process.env.JWT_SECRET, { expiresIn: "7d" })
    
    const res = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        firstname: user.firstname,
        lastname: user.lastname,
        role: user.role,
        phone: user.phone,
        gender: user.gender,
        age: user.age,
        birthday: user.birthday,
        address: user.address,
      },
    });

    res.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production"  ? true : false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
        
      return res;

  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
