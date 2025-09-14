import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function GET(req) {
     try {
    const token = req.cookies.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return NextResponse.json({
      id: decoded.id,
      email: decoded.email,
      firstname: decoded.firstname,
      role: decoded.role,
    });
  } catch (err) {
    console.error("Auth error:", err.message);
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
}