import { randomBytes, randomUUID } from "node:crypto";
import { db, initDb } from "./db";

export type BookingValues = {
  name: string;
  phone: string;
  doctor: string;
  date: string;
  time: string;
  reason: string;
  notes: string;
};

export type BookingRow = {
  id: string;
  reference: string;
  name: string;
  phone: string;
  doctor: string;
  appointment_date: string;
  appointment_time: string;
  reason: string;
  notes: string;
  status: string;
  call_request_id: string | null;
  call_status: string;
  email_status: string;
  created_at: string;
};

export type DispatchResult = {
  status: string;
  requestId?: string | number | null;
  error?: string;
};

export type EmailResult = {
  status: string;
  id?: string | null;
  error?: string;
};

const DOCTORS: Record<string, string> = {
  "dr-abhhimanyu-singh": "Dr. Abhhimanyu Singh",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function validateBooking(input: unknown): {
  errors: Record<string, string>;
  values: BookingValues;
} {
  const body = isRecord(input) ? input : {};
  const errors: Record<string, string> = {};

  const values: BookingValues = {
    name: String(body.name ?? "").trim(),
    phone: String(body.phone ?? "").trim(),
    doctor: String(body.doctor ?? ""),
    date: String(body.date ?? ""),
    time: String(body.time ?? ""),
    reason: String(body.reason ?? ""),
    notes: String(body.notes ?? "").slice(0, 300),
  };

  if (values.name.length < 2) {
    errors.name = "Please enter your full name (at least 2 characters).";
  }

  const digits = values.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) {
    errors.phone = "Please enter a valid phone number (10–15 digits).";
  }

  if (!DOCTORS[values.doctor]) {
    errors.doctor = "Please choose a doctor.";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
    errors.date = "Please choose a valid date.";
  } else {
    const chosen = new Date(`${values.date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(chosen.getTime()) || chosen < today) {
      errors.date = "Please choose today or a future date.";
    }
  }

  if (!values.time) {
    errors.time = "Please choose a time.";
  }

  if (!values.reason) {
    errors.reason = "Please choose a reason for your visit.";
  }

  if (values.notes.length > 300) {
    errors.notes = "Please keep notes under 300 characters.";
  }

  return { errors, values: { ...values, doctor: DOCTORS[values.doctor] || values.doctor } };
}

export function toE164(phone: string): string {
  const digits = String(phone).replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
}

export function normalizePhone(phone: string): string {
  return String(phone).replace(/\D/g, "");
}

async function createReference(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const reference = `CC-${randomBytes(4).toString("hex").slice(0, 6).toUpperCase()}`;
    const existing = await db.execute({
      sql: "SELECT 1 FROM bookings WHERE reference = ? LIMIT 1",
      args: [reference],
    });
    if (existing.rows.length === 0) return reference;
  }
  throw new Error("Could not generate a unique reference");
}

export async function createBooking(values: BookingValues): Promise<BookingRow> {
  await initDb();
  const id = randomUUID();
  const reference = await createReference();
  const createdAt = new Date().toISOString();

  await db.execute({
    sql: `
      INSERT INTO bookings
        (id, reference, name, phone, doctor, appointment_date, appointment_time,
         reason, notes, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `,
    args: [
      id,
      reference,
      values.name,
      values.phone,
      values.doctor,
      values.date,
      values.time,
      values.reason,
      values.notes,
      createdAt,
    ],
  });

  const result = await db.execute({
    sql: "SELECT * FROM bookings WHERE id = ? LIMIT 1",
    args: [id],
  });
  return result.rows[0] as unknown as BookingRow;
}

export async function updateBooking(
  id: string,
  patch: {
    call_status?: string;
    email_status?: string;
    call_request_id?: string | null;
  }
): Promise<void> {
  const assignments: string[] = [];
  const args: (string | number | null)[] = [];

  if (patch.call_status !== undefined) {
    assignments.push("call_status = ?");
    args.push(patch.call_status);
  }
  if (patch.email_status !== undefined) {
    assignments.push("email_status = ?");
    args.push(patch.email_status);
  }
  if (patch.call_request_id !== undefined) {
    assignments.push("call_request_id = ?");
    args.push(patch.call_request_id);
  }

  if (assignments.length === 0) return;
  args.push(id);

  await db.execute({
    sql: `UPDATE bookings SET ${assignments.join(", ")} WHERE id = ?`,
    args,
  });
}

function friendlyCallError(raw: string): string {
  if (/concurrent call limit/i.test(raw)) {
    return "The confirmation line is busy with another call. Please try again shortly.";
  }
  return raw;
}

export async function dispatchCall(booking: BookingRow): Promise<DispatchResult> {
  if (!process.env.OMNIDIM_API_KEY || !process.env.OMNIDIM_AGENT_ID) {
    return { status: "skipped", error: "OMNIDIM_API_KEY / OMNIDIM_AGENT_ID not set" };
  }

  try {
    const response = await fetch("https://omnidim.io/api/v1/calls/dispatch", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OMNIDIM_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        agent_id: Number(process.env.OMNIDIM_AGENT_ID),
        to_number: toE164(booking.phone),
        call_context: {
          patient_name: booking.name,
          doctor: booking.doctor,
          date: booking.appointment_date,
          time: booking.appointment_time,
          reason: booking.reason,
          reference: booking.reference,
        },
        metadata: {
          source: "website-booking",
          booking_id: booking.id,
        },
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (!response.ok) {
      return {
        status: "failed",
        error: friendlyCallError(
          String(
            payload.error_description ||
              payload.error ||
              `HTTP ${response.status}`
          )
        ),
      };
    }

    return {
      status: String(payload.status || "dispatched"),
      requestId: (payload.requestId as string | number | undefined) ?? null,
    };
  } catch (error) {
    return { status: "failed", error: error instanceof Error ? error.message : String(error) };
  }
}

async function sendEmail(input: {
  to: string;
  from: string;
  subject: string;
  text: string;
}): Promise<EmailResult> {
  if (!process.env.RESEND_API_KEY) {
    return { status: "skipped", error: "RESEND_API_KEY not set" };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: input.from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (!response.ok) {
      return {
        status: "failed",
        error: String(payload.message || payload.error || `HTTP ${response.status}`),
      };
    }

    return { status: "sent", id: (payload.id as string) ?? null };
  } catch (error) {
    return { status: "failed", error: error instanceof Error ? error.message : String(error) };
  }
}

export async function emailBooking(booking: BookingRow): Promise<EmailResult> {
  if (!process.env.MY_EMAIL) {
    return { status: "skipped", error: "MY_EMAIL not set" };
  }

  return sendEmail({
    to: process.env.MY_EMAIL,
    from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
    subject: `New booking ${booking.reference} — ${booking.name}`,
    text: [
      "New appointment request",
      "",
      `Reference: ${booking.reference}`,
      `Patient: ${booking.name}`,
      `Phone: ${booking.phone}`,
      `Doctor: ${booking.doctor}`,
      `Date: ${booking.appointment_date}`,
      `Time: ${booking.appointment_time}`,
      `Reason: ${booking.reason}`,
      `Notes: ${booking.notes || "—"}`,
      `Received: ${booking.created_at}`,
      `Status: ${booking.status}`,
    ].join("\n"),
  });
}

export async function emailCallResult(
  booking: BookingRow,
  result: { recordingUrl: string; transcript: string; outcome: string }
): Promise<EmailResult> {
  if (!process.env.MY_EMAIL) {
    return { status: "skipped", error: "MY_EMAIL not set" };
  }

  const transcript = result.transcript.trim() ? result.transcript.slice(0, 12000) : "Not available";
  const recording = result.recordingUrl.trim() || "Not available";

  return sendEmail({
    to: process.env.MY_EMAIL,
    from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
    subject: `Call result ${booking.reference} — ${booking.name}`,
    text: [
      "OmniDimension call result",
      "",
      `Reference: ${booking.reference}`,
      `Patient: ${booking.name}`,
      `Phone: ${booking.phone}`,
      `Doctor: ${booking.doctor}`,
      `Appointment: ${booking.appointment_date} at ${booking.appointment_time}`,
      `Reason: ${booking.reason}`,
      `Outcome: ${result.outcome || "Not provided"}`,
      `Recording: ${recording}`,
      "",
      "Transcript:",
      transcript,
    ].join("\n"),
  });
}