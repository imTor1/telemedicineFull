import { NextResponse } from "next/server";
import { pool } from "../../../../../lib/db";

export const runtime = "nodejs";

const VALID_STATUS = ["pending", "confirmed", "completed", "canceled"];

export async function PUT(req, ctx) {
  try {
    const { id } = await ctx.params;
    const apptId = Number(id);
    if (!apptId) {
      return NextResponse.json(
        { ok: false, error: "Missing appointment id" },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { status, userId } = body || {};

    if (!status || !userId) {
      return NextResponse.json(
        { ok: false, error: "Missing status or userId" },
        { status: 400 }
      );
    }
    if (!VALID_STATUS.includes(status)) {
      return NextResponse.json({ ok: false, error: "Invalid status" }, { status: 400 });
    }

    const [result] = await pool.execute(
      `
      UPDATE appointments
         SET status = ?,
             updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?
      `,
      [status, apptId, userId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบรายการ หรือไม่มีสิทธิ์แก้ไข" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "อัปเดตสถานะสำเร็จ",
      appointmentId: apptId,
      newStatus: status,
    });
  } catch (err) {
    console.error("PUT /api/appointment/[id] error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
