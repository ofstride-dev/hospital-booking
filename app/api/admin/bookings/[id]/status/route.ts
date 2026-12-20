import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db, initDb } from "@/lib/db";
import { isAdminSession } from "@/lib/auth";
import { BOOKING_STATUSES } from "@/lib/status";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminSession())) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ ok: false, message: "Invalid origin." }, { status: 403 });
  }

  const { id } = await params;
  const form = await request.formData();
  const status = String(form.get("status") ?? "");

  if (!(BOOKING_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.redirect(new URL("/admin?error=invalid", request.url), 303);
  }

  await initDb();
  const result = await db.execute({
    sql: "UPDATE bookings SET status = ? WHERE id = ?",
    args: [status, id],
  });

  if (result.rowsAffected === 0) {
    return NextResponse.redirect(new URL("/admin?error=notfound", request.url), 303);
  }

  revalidatePath("/admin");
  return NextResponse.redirect(new URL("/admin?updated=1", request.url), 303);
}