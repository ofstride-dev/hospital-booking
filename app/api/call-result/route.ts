import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db, initDb } from "@/lib/db";
import { emailCallResult, normalizePhone, type BookingRow } from "@/lib/booking";

export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function firstString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    if (isRecord(value)) {
      const nested = firstString(value.id, value.value, value.url);
      if (nested) return nested;
    }
  }
  return "";
}

function transcriptOf(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map((item) => JSON.stringify(item)).join("\n");
  if (isRecord(value)) {
    if (typeof value.transcript === "string") return value.transcript;
    if (typeof value.text === "string") return value.text;
    if (typeof value.conversation === "string") return value.conversation;
    if (Array.isArray(value.messages)) return JSON.stringify(value.messages, null, 2);
    return JSON.stringify(value, null, 2);
  }
  return "";
}

function recordingOf(value: unknown): string {
  if (typeof value === "string") return value;
  if (isRecord(value)) {
    return firstString(value.url, value.recording_url, value.audio_url, value.link);
  }
  return "";
}

function phoneMatches(left: string, right: string): boolean {
  const a = normalizePhone(left);
  const b = normalizePhone(right);
  return a === b || (a.length >= 10 && b.length >= 10 && a.slice(-10) === b.slice(-10));
}

function deriveStatus(outcome: string): string {
  const lower = outcome.toLowerCase();
  if (/reschedul|cancel|not possible|can'?t|cannot/i.test(lower)) return "reschedule_requested";
  if (/no[ -]?answer|voicemail|busy|failed|decline/i.test(lower)) return "no_answer";
  if (/confirm|yes|completed|connected|success/i.test(lower)) return "confirmed";
  return "completed";
}

export async function POST(request: Request) {
  const expectedSecret = process.env.OMNIDIM_WEBHOOK_SECRET;
  if (expectedSecret) {
    const url = new URL(request.url);
    const provided =
      request.headers.get("x-omnidim-secret") ||
      request.headers.get("x-webhook-secret") ||
      url.searchParams.get("secret") ||
      "";
    if (provided !== expectedSecret) {
      return NextResponse.json({ ok: false, message: "Unauthorized webhook." }, { status: 401 });
    }
  }

  const contentType = request.headers.get("content-type") || "";
  let body: unknown = null;

  if (contentType.includes("application/json")) {
    body = await request.json().catch(() => null);
  } else {
    const form = await request.formData().catch(() => null);
    body = form ? Object.fromEntries(form.entries()) : null;
  }

  if (!isRecord(body)) {
    return NextResponse.json({ ok: false, message: "Invalid webhook payload." }, { status: 400 });
  }

  const nested = isRecord(body.data) ? body.data : {};
  const payload = { ...body, ...nested };

  const callRequestId = firstString(
    isRecord(payload.call_request_id) ? payload.call_request_id.id : payload.call_request_id,
    payload.request_id,
    payload.call_id,
    payload.id
  );
  const reference = firstString(payload.reference, payload.booking_reference);
  const phone = firstString(
    payload.to_number,
    payload.phone,
    isRecord(payload.customer) ? payload.customer.phone : undefined,
    isRecord(payload.call) ? payload.call.to_number : undefined
  );
  const outcome = firstString(
    payload.outcome,
    payload.call_status,
    payload.status,
    payload.result,
    payload.disposition
  );
  const recordingUrl = recordingOf(payload.recording_url || payload.recording);
  const transcript = transcriptOf(
    payload.transcript || payload.transcript_text || payload.call_conversation || payload.transcript_url
  );

  await initDb();

  let booking: BookingRow | undefined;

  if (callRequestId) {
    const result = await db.execute({
      sql: "SELECT * FROM bookings WHERE call_request_id = ? LIMIT 1",
      args: [callRequestId],
    });
    booking = result.rows[0] as unknown as BookingRow | undefined;
  }

  if (!booking && reference) {
    const result = await db.execute({
      sql: "SELECT * FROM bookings WHERE reference = ? LIMIT 1",
      args: [reference],
    });
    booking = result.rows[0] as unknown as BookingRow | undefined;
  }

  if (!booking && phone) {
    const recent = await db.execute({
      sql: "SELECT * FROM bookings ORDER BY created_at DESC LIMIT 50",
      args: [],
    });
    booking = recent.rows.find(
      (row) => phoneMatches(String(row.phone), phone)
    ) as BookingRow | undefined;
  }

  if (!booking) {
    return NextResponse.json(
      { ok: false, message: "No matching booking found for this call." },
      { status: 404 }
    );
  }

  if (callRequestId) {
    const existing = await db.execute({
      sql: "SELECT id FROM call_logs WHERE booking_id = ? AND call_request_id = ? LIMIT 1",
      args: [booking.id, callRequestId],
    });
    if (existing.rows.length > 0) {
      return NextResponse.json({ ok: true, duplicate: true, booking_id: booking.id });
    }
  }

  const logId = randomUUID();
  await db.execute({
    sql: `
      INSERT INTO call_logs
        (id, booking_id, call_request_id, recording_url, transcript, outcome, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      logId,
      booking.id,
      callRequestId || null,
      recordingUrl || null,
      transcript || null,
      outcome || null,
      new Date().toISOString(),
    ],
  });

  const status = deriveStatus(outcome);
  await db.execute({
    sql: "UPDATE bookings SET status = ?, call_status = ? WHERE id = ?",
    args: [status, outcome || status, booking.id],
  });

  const email = await emailCallResult(booking, {
    recordingUrl,
    transcript,
    outcome,
  });

  return NextResponse.json({
    ok: true,
    booking_id: booking.id,
    call_log_id: logId,
    duplicate: false,
    email,
  });
}