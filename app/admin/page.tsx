import Link from "next/link";
import { redirect } from "next/navigation";
import { db, initDb } from "@/lib/db";
import { isAdminSession } from "@/lib/auth";
import {
  BOOKING_STATUSES,
  statusClasses,
  statusLabel,
} from "@/lib/status";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AdminBooking = {
  id: string;
  reference: string;
  name: string;
  phone: string;
  doctor: string;
  appointment_date: string;
  appointment_time: string;
  reason: string;
  notes: string | null;
  status: string;
  created_at: string;
  call_log_id: string | null;
  recording_url: string | null;
  transcript: string | null;
  outcome: string | null;
  call_created_at: string | null;
};

async function loadBookings(): Promise<AdminBooking[]> {
  await initDb();
  const result = await db.execute({
    sql: `
      SELECT
        b.id,
        b.reference,
        b.name,
        b.phone,
        b.doctor,
        b.appointment_date,
        b.appointment_time,
        b.reason,
        b.notes,
        b.status,
        b.created_at,
        c.id AS call_log_id,
        c.recording_url,
        c.transcript,
        c.outcome,
        c.created_at AS call_created_at
      FROM bookings b
      LEFT JOIN call_logs c ON c.id = (
        SELECT id
        FROM call_logs
        WHERE booking_id = b.id
        ORDER BY created_at DESC, id DESC
        LIMIT 1
      )
      ORDER BY b.created_at DESC
    `,
    args: [],
  });

  return result.rows as unknown as AdminBooking[];
}

function formatDate(value: string): string {
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? `${value}Z`
    : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDay(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function outcomeLabel(outcome: string | null): string {
  if (!outcome) return "No call logged";
  const value = outcome.toLowerCase();
  if (value.includes("reschedule")) return "Reschedule requested";
  if (value.includes("no_answer") || value.includes("no answer")) return "No answer";
  if (value.includes("confirm")) return "Confirmed";
  if (value.includes("fail")) return "Failed";
  return outcome;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string; error?: string }>;
}) {
  if (!(await isAdminSession())) {
    redirect("/admin/login");
  }

  const { updated, error } = await searchParams;
  const bookings = await loadBookings();

  return (
    <main className="min-h-dvh bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">
              Clinic admin
            </p>
            <h1 className="text-xl font-semibold tracking-tight">All bookings</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Back to site
            </Link>
            <form action="/api/admin/logout" method="post">
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1100px] px-4 py-6">
        {updated === "1" && (
          <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
            Booking status updated.
          </p>
        )}
        {error === "invalid" && (
          <p className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800 ring-1 ring-rose-200">
            That status change was not valid.
          </p>
        )}
        {error === "notfound" && (
          <p className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800 ring-1 ring-rose-200">
            That booking could not be found.
          </p>
        )}

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-600">
            {bookings.length} booking{bookings.length === 1 ? "" : "s"} · latest first
          </p>
          <Link
            href="/admin"
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            Refresh
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200">
            <p className="text-base font-medium text-slate-900">No bookings yet</p>
            <p className="mt-1 text-sm text-slate-600">
              New bookings will appear here after the booking form is submitted.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-slate-200">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3 font-semibold">Patient / booking</th>
                    <th className="px-4 py-3 font-semibold">Appointment</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Call recording / outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="align-top">
                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-900">{booking.name}</p>
                        <a
                          href={`tel:${booking.phone.replace(/[^\d+]/g, "")}`}
                          className="text-sm text-brand-700 hover:underline"
                        >
                          {booking.phone}
                        </a>
                        <p className="mt-1 text-xs text-slate-500">{booking.reference}</p>
                        <p className="text-xs text-slate-500">
                          {formatDate(booking.created_at)}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-medium text-slate-900">
                          {formatDay(booking.appointment_date)} · {booking.appointment_time}
                        </p>
                        <p className="text-slate-700">{booking.doctor}</p>
                        <p className="mt-1 text-slate-600">{booking.reason}</p>
                        {booking.notes ? (
                          <p className="mt-1 text-xs text-slate-500">Notes: {booking.notes}</p>
                        ) : null}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClasses(
                            booking.status
                          )}`}
                        >
                          {statusLabel(booking.status)}
                        </span>
                        <form
                          action={`/api/admin/bookings/${booking.id}/status`}
                          method="post"
                          className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-center"
                        >
                          <select
                            name="status"
                            defaultValue={booking.status}
                            aria-label={`Status for ${booking.name} (${booking.reference})`}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 sm:w-auto"
                          >
                            {BOOKING_STATUSES.map((value) => (
                              <option key={value} value={value}>
                                {statusLabel(value)}
                              </option>
                            ))}
                          </select>
                          <button
                            type="submit"
                            className="whitespace-nowrap rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
                          >
                            Update
                          </button>
                        </form>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-medium text-slate-900">
                          {outcomeLabel(booking.outcome)}
                        </p>
                        {booking.recording_url ? (
                          <a
                            href={booking.recording_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex text-sm font-medium text-brand-700 hover:underline"
                          >
                            Open recording
                          </a>
                        ) : (
                          <p className="mt-1 text-xs text-slate-500">No recording</p>
                        )}
                        {booking.transcript ? (
                          <details className="mt-2">
                            <summary className="cursor-pointer text-xs font-medium text-slate-600">
                              Transcript
                            </summary>
                            <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-2 text-xs leading-5 text-slate-700">
                              {booking.transcript}
                            </pre>
                          </details>
                        ) : null}
                        {booking.call_log_id ? (
                          <p className="mt-2 break-all text-[11px] text-slate-400">
                            Call {booking.call_log_id}
                          </p>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <p className="mt-4 text-xs text-slate-500">
          Status changes are saved immediately. Call data comes from the OmniDimension webhook.
        </p>
      </div>
    </main>
  );
}