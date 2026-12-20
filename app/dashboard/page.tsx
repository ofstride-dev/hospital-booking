import Link from "next/link";
import { db, initDb } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function formatDate(value: string): string {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

function formatTime(value: string): string {
  if (!value) return "—";
  const [hour, minute] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatCreated(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

function badge(status: string): string {
  const value = status.toLowerCase();
  if (value.includes("reschedul")) return "bg-amber-50 text-amber-900 ring-amber-200";
  if (value.includes("no_answer") || value.includes("no answer") || value.includes("failed")) {
    return "bg-rose-50 text-rose-800 ring-rose-200";
  }
  if (value.includes("confirm")) return "bg-emerald-50 text-emerald-800 ring-emerald-200";
  return "bg-slate-100 text-slate-700 ring-slate-200";
}

export default async function DashboardPage() {
  await initDb();

  const [bookingsResult, logsResult, countsResult] = await Promise.all([
    db.execute({
      sql: `
        SELECT
          b.id, b.reference, b.name, b.phone, b.doctor,
          b.appointment_date, b.appointment_time, b.reason, b.status,
          b.call_status, b.email_status, b.created_at,
          c.id AS call_log_id, c.recording_url, c.transcript, c.outcome,
          c.created_at AS call_created_at
        FROM bookings b
        LEFT JOIN call_logs c ON c.id = (
          SELECT id FROM call_logs WHERE booking_id = b.id
          ORDER BY created_at DESC, id DESC LIMIT 1
        )
        ORDER BY b.created_at DESC
        LIMIT 200
      `,
      args: [],
    }),
    db.execute({ sql: "SELECT COUNT(*) AS count FROM call_logs", args: [] }),
    db.execute({
      sql: `
        SELECT
          COUNT(*) AS bookings,
          SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed,
          SUM(CASE WHEN status = 'reschedule_requested' THEN 1 ELSE 0 END) AS reschedules,
          SUM(CASE WHEN status = 'no_answer' THEN 1 ELSE 0 END) AS no_answers
        FROM bookings
      `,
      args: [],
    }),
  ]);

  const bookings = bookingsResult.rows as Array<Record<string, unknown>>;
  const logs = logsResult.rows as Array<Record<string, unknown>>;
  const counts = countsResult.rows[0] as Record<string, unknown>;

  return (
    <main className="min-h-dvh bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
              Clinic operations
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Booking & call dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Recent appointments and their OmniDimension call outcomes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 ring-1 ring-brand-200 transition hover:bg-brand-50"
            >
              Back to site
            </Link>
            <a
              href="/dashboard"
              className="inline-flex items-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Refresh
            </a>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Bookings", value: Number(counts.bookings ?? 0) },
            { label: "Confirmed", value: Number(counts.confirmed ?? 0) },
            { label: "Reschedules", value: Number(counts.reschedules ?? 0) },
            { label: "No answers", value: Number(counts.no_answers ?? 0) },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-white p-5 ring-1 ring-brand-100">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {stat.label}
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-white ring-1 ring-brand-100">
          <div className="flex flex-col gap-2 border-b border-brand-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent bookings</h2>
              <p className="mt-1 text-sm text-slate-500">
                {bookings.length} shown · {Number(logs[0]?.count ?? 0)} call logs
              </p>
            </div>
            <p className="text-xs text-slate-500">
              Newest first · last 200 bookings
            </p>
          </div>

          {bookings.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600">
              No bookings yet. Submit the booking form to see the first record here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-100 bg-brand-50/60 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3 font-semibold">Patient / contact</th>
                    <th className="px-4 py-3 font-semibold">Appointment</th>
                    <th className="px-4 py-3 font-semibold">Doctor / reason</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Call</th>
                    <th className="px-4 py-3 font-semibold">Recording / transcript</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-100/80">
                  {bookings.map((booking) => {
                    const bookingId = String(booking.id);
                    const callLogId = booking.call_log_id ? String(booking.call_log_id) : null;
                    const transcript = booking.transcript
                      ? String(booking.transcript)
                      : "";
                    const recordingUrl = booking.recording_url
                      ? String(booking.recording_url)
                      : "";

                    return (
                      <tr key={bookingId} className="align-top">
                        <td className="px-4 py-4">
                          <p className="font-medium text-slate-900">{String(booking.name)}</p>
                          <p className="mt-1 text-xs text-slate-500">{String(booking.phone)}</p>
                          <p className="mt-1 font-mono text-[11px] text-slate-400">
                            {String(booking.reference)}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-slate-900">
                            {formatDate(String(booking.appointment_date))}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {formatTime(String(booking.appointment_time))}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Booked {formatCreated(String(booking.created_at))}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-slate-900">{String(booking.doctor)}</p>
                          <p className="mt-1 max-w-xs text-xs text-slate-500">
                            {String(booking.reason)}
                          </p>
                          {booking.notes ? (
                            <p className="mt-1 max-w-xs text-xs text-slate-400">
                              Notes: {String(booking.notes)}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${badge(
                              String(booking.status)
                            )}`}
                          >
                            {String(booking.status)}
                          </span>
                          <p className="mt-2 text-[11px] text-slate-400">
                            Call: {String(booking.call_status)} · Email:{" "}
                            {String(booking.email_status)}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-slate-900">
                            {booking.outcome ? String(booking.outcome) : "No call log yet"}
                          </p>
                          {booking.call_request_id ? (
                            <p className="mt-1 font-mono text-[11px] text-slate-400">
                              {String(booking.call_request_id)}
                            </p>
                          ) : null}
                          {callLogId ? (
                            <p className="mt-1 text-[11px] text-slate-400">
                              Log {callLogId.slice(0, 8)}…
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-4">
                          {recordingUrl ? (
                            <a
                              href={recordingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-medium text-brand-700 underline hover:text-brand-800"
                            >
                              Open recording
                            </a>
                          ) : (
                            <span className="text-slate-400">No recording</span>
                          )}
                          {transcript ? (
                            <details className="mt-2 max-w-md">
                              <summary className="cursor-pointer text-xs font-medium text-brand-700">
                                Transcript
                              </summary>
                              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700 ring-1 ring-slate-200">
                                {transcript}
                              </pre>
                            </details>
                          ) : (
                            <p className="mt-2 text-xs text-slate-400">No transcript</p>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-brand-100">
            <h2 className="text-base font-semibold text-slate-900">Database</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-600">bookings</dt>
                <dd className="font-mono text-xs text-slate-500">
                  {Number(counts.bookings ?? 0)} rows
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-600">call_logs</dt>
                <dd className="font-mono text-xs text-slate-500">
                  {logs[0] ? Number(logs[0].count ?? 0) : 0} rows
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              SQLite schema, hosted with Turso in production. Local runs use{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5">data/bookings.db</code>.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 ring-1 ring-brand-100">
            <h2 className="text-base font-semibold text-slate-900">Webhook endpoint</h2>
            <p className="mt-2 break-all rounded-xl bg-slate-50 p-3 font-mono text-xs text-slate-700 ring-1 ring-slate-200">
              /api/call-result
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Point the OmniDimension agent&apos;s post-call webhook here. Set{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5">OMNIDIM_WEBHOOK_SECRET</code>{" "}
              and send it as the{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5">x-omnidim-secret</code>{" "}
              header. The route matches the booking by call request ID, reference, or phone,
              saves the recording/transcript/outcome, and emails the clinic.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}