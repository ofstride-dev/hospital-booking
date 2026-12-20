import { NextResponse } from "next/server";
import {
  createBooking,
  dispatchCall,
  emailBooking,
  updateBooking,
  validateBooking,
} from "@/lib/booking";

export const runtime = "nodejs";

const bookingsByIp = new Map<string, { count: number; reset: number }>();

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = bookingsByIp.get(ip) || { count: 0, reset: now + 10 * 60 * 1000 };

  if (now > entry.reset) {
    entry.count = 0;
    entry.reset = now + 10 * 60 * 1000;
  }

  entry.count += 1;
  bookingsByIp.set(ip, entry);

  return entry.count > 10;
}

export async function POST(request: Request) {
  if (isRateLimited(clientIp(request))) {
    return NextResponse.json(
      { ok: false, message: "Too many booking requests. Please try again later." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const { errors, values } = validateBooking(body);

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { ok: false, errors, message: "Please fix the highlighted fields." },
      { status: 422 }
    );
  }

  let booking;
  try {
    booking = await createBooking(values);
  } catch (error) {
    console.error("booking insert failed", error);
    return NextResponse.json(
      { ok: false, message: "Could not save your booking. Please call the clinic." },
      { status: 500 }
    );
  }

  const call = await dispatchCall(booking);
  await updateBooking(booking.id, {
    call_status: call.status,
    call_request_id: call.requestId === null || call.requestId === undefined ? null : String(call.requestId),
  });

  const email = await emailBooking(booking);
  await updateBooking(booking.id, { email_status: email.status });

  const callOk = call.status === "dispatched" || call.status === "completed";
  const emailOk = email.status === "sent";
  const ok = callOk && emailOk;
  const firstName = values.name.split(/\s+/)[0] || "there";

  let message: string;
  if (ok) {
    message = `Thanks, ${firstName}. Your booking is saved. We've started a confirmation call to your phone and emailed the clinic the details.`;
  } else if (!callOk && emailOk) {
    message = `Your booking is saved, but the confirmation call couldn't start. The clinic has been emailed — please call us if you don't hear back.`;
  } else if (callOk && !emailOk) {
    message = `Your booking is saved and a confirmation call has been started. We couldn't email the clinic, so please call us if you need confirmation.`;
  } else {
    message = `Your booking is saved, but the confirmation call and email didn't go through. Please call the clinic.`;
  }

  return NextResponse.json({
    ok,
    reference: booking.reference,
    message,
    call,
    email,
  });
}