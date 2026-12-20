"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { doctors, reasonsForVisit, timeSlots } from "@/lib/doctors";
import { clinic } from "@/lib/clinic";
import {
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  LockIcon,
  PhoneIcon,
} from "@/components/icons";

type FormValues = {
  name: string;
  phone: string;
  doctor: string;
  date: string;
  time: string;
  reason: string;
  notes: string;
};

type FormErrors = Partial<Record<keyof FormValues | "form", string>>;

const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT || "/api/book";

const emptyValues: FormValues = {
  name: "",
  phone: "",
  doctor: "",
  date: "",
  time: "",
  reason: "",
  notes: "",
};

function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().split("T")[0];
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your full name (at least 2 characters).";
  }

  const digits = values.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) {
    errors.phone = "Please enter a valid phone number (10–15 digits).";
  }

  if (!values.doctor) {
    errors.doctor = "Please choose a doctor.";
  }

  if (!values.date) {
    errors.date = "Please choose a date.";
  } else {
    const chosen = new Date(`${values.date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(chosen.getTime())) {
      errors.date = "Please choose a valid date.";
    } else if (chosen < today) {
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

  return errors;
}

function formatDate(iso: string) {
  if (!iso) return "Not selected yet";
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(time: string) {
  if (!time) return "Not selected yet";
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatSlot(slot: string) {
  return formatTime(slot);
}

function inputClass(hasError: boolean) {
  return [
    "w-full rounded-2xl border bg-white px-3.5 py-2.5 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400",
    hasError
      ? "border-rose-300 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
      : "border-brand-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10",
  ].join(" ");
}

export default function BookingForm() {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [result, setResult] = useState<{
    ok: boolean;
    reference: string;
    message: string;
    call?: { status: string; error?: string };
    email?: { status: string; error?: string };
  } | null>(null);
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    setMinDate(todayISO());

    const doctorId = new URLSearchParams(window.location.search).get("doctor");
    if (doctorId && doctors.some((doctor) => doctor.id === doctorId)) {
      setValues((current) => ({ ...current, doctor: doctorId }));
    }
  }, []);

  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => doctor.id === values.doctor),
    [values.doctor]
  );

  const showError = (key: keyof FormValues) => Boolean(errors[key] && (touched[key] || submitted));

  function update<K extends keyof FormValues>(key: K, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleDateChange(value: string) {
    setValues((current) => ({ ...current, date: value, time: "" }));
  }

  function resetForm() {
    setValues(emptyValues);
    setErrors({});
    setTouched({});
    setSubmitted(false);
    setStatus("idle");
    setResult(null);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstKey = (Object.keys(nextErrors) as (keyof FormValues)[])[0];
    if (firstKey) {
      document.getElementById(`field-${firstKey}`)?.focus();
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.reference) {
        throw new Error(data.message || "Request failed");
      }

      setResult(data);
      setStatus("success");
    } catch {
      setStatus("idle");
      setErrors({
        form: "Something went wrong while sending your request. Please try again, or call the clinic.",
      });
    }
  }

  if (status === "success") {
    return (
      <section className="shell py-10 sm:py-14">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-[2rem] bg-white p-6 shadow-lift ring-1 ring-brand-100 sm:p-10">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircleIcon className="h-7 w-7" />
            </span>

            <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Appointment request received
            </h1>
            <p className="mt-2 text-slate-600">{result?.message}</p>

            {!result?.ok && (
              <div className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
                <LockIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Partial confirmation</p>
                  <p className="mt-1">
                    Your booking is saved, but not every step completed. Please call the clinic at{" "}
                    <a href={`tel:${clinic.phoneHref}`} className="font-semibold underline">
                      {clinic.phone}
                    </a>{" "}
                    so we can sort it out.
                  </p>
                  {result?.call?.status === "failed" && (
                    <p className="mt-1">Confirmation call: {result.call.error}</p>
                  )}
                  {result?.email?.status === "failed" && (
                    <p className="mt-1">Email: {result.email.error}</p>
                  )}
                </div>
              </div>
            )}

            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-brand-50/70 p-4 ring-1 ring-brand-100">
                <dt className="text-xs font-medium uppercase tracking-wide text-brand-700">Doctor</dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {selectedDoctor?.name ?? "—"}
                </dd>
              </div>
              <div className="rounded-xl bg-brand-50/70 p-4 ring-1 ring-brand-100">
                <dt className="text-xs font-medium uppercase tracking-wide text-brand-700">When</dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {formatDate(values.date)} at {formatTime(values.time)}
                </dd>
              </div>
              <div className="rounded-xl bg-brand-50/70 p-4 ring-1 ring-brand-100">
                <dt className="text-xs font-medium uppercase tracking-wide text-brand-700">Reason</dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">{values.reason}</dd>
              </div>
              <div className="rounded-xl bg-brand-50/70 p-4 ring-1 ring-brand-100">
                <dt className="text-xs font-medium uppercase tracking-wide text-brand-700">Reference</dt>
                <dd className="mt-1 font-mono text-sm font-medium text-slate-900">
                {result?.reference ?? "—"}
              </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Book another appointment
              </button>
              <a
                href={`tel:${clinic.phoneHref}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-800 ring-1 ring-brand-200 transition hover:bg-brand-50"
              >
                <PhoneIcon className="h-4 w-4 text-brand-700" />
                Call the clinic
              </a>
            </div>

            <p className="mt-4 text-center text-xs text-slate-500">
              Need to change something? Call us and we&apos;ll update the request.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="shell py-10 sm:py-14">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="rounded-[2rem] bg-white p-5 shadow-soft ring-1 ring-brand-100 sm:p-7"
          aria-busy={status === "submitting"}
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">Your details</h2>
              <p className="mt-1 text-sm text-slate-500">Used to confirm your appointment.</p>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <LockIcon className="h-3.5 w-3.5" />
              Private and secure
            </p>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="field-name" className="block text-sm font-medium text-slate-800">
                Patient name <span className="text-rose-600" aria-hidden="true">*</span>
              </label>
              <input
                id="field-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                onBlur={() => setTouched((current) => ({ ...current, name: true }))}
                aria-invalid={showError("name")}
                aria-describedby={showError("name") ? "name-error" : undefined}
                className={`mt-1.5 ${inputClass(showError("name"))}`}
                placeholder="Ravi Kumar"
              />
              {showError("name") && (
                <p id="name-error" className="mt-1.5 text-sm text-rose-700">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="field-phone" className="block text-sm font-medium text-slate-800">
                Phone number <span className="text-rose-600" aria-hidden="true">*</span>
              </label>
              <input
                id="field-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={values.phone}
                onChange={(event) => update("phone", event.target.value)}
                onBlur={() => setTouched((current) => ({ ...current, phone: true }))}
                aria-invalid={showError("phone")}
                aria-describedby={showError("phone") ? "phone-error" : undefined}
                className={`mt-1.5 ${inputClass(showError("phone"))}`}
                placeholder="98765 43210"
              />
              {showError("phone") && (
                <p id="phone-error" className="mt-1.5 text-sm text-rose-700">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 border-t border-brand-100 pt-6">
            <h3 className="text-base font-semibold text-slate-900">Appointment</h3>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="field-doctor" className="block text-sm font-medium text-slate-800">
                  Doctor <span className="text-rose-600" aria-hidden="true">*</span>
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="field-doctor"
                    name="doctor"
                    required
                    value={values.doctor}
                    onChange={(event) => update("doctor", event.target.value)}
                    onBlur={() => setTouched((current) => ({ ...current, doctor: true }))}
                    aria-invalid={showError("doctor")}
                    aria-describedby={showError("doctor") ? "doctor-error" : undefined}
                    className={`${inputClass(showError("doctor"))} appearance-none pr-10`}
                  >
                    <option value="">Select a doctor</option>
                    {doctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.name} — {doctor.specialty}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
                {showError("doctor") && (
                  <p id="doctor-error" className="mt-1.5 text-sm text-rose-700">
                    {errors.doctor}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="field-date" className="block text-sm font-medium text-slate-800">
                  Date <span className="text-rose-600" aria-hidden="true">*</span>
                </label>
                <div className="relative mt-1.5">
                  <CalendarIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="field-date"
                    name="date"
                    type="date"
                    required
                    min={minDate || undefined}
                    value={values.date}
                    onChange={(event) => handleDateChange(event.target.value)}
                    onBlur={() => setTouched((current) => ({ ...current, date: true }))}
                    aria-invalid={showError("date")}
                    aria-describedby={showError("date") ? "date-error" : undefined}
                    className={`${inputClass(showError("date"))} pl-9 [&::-webkit-calendar-picker-indicator]:opacity-50`}
                  />
                </div>
                {showError("date") && (
                  <p id="date-error" className="mt-1.5 text-sm text-rose-700">
                    {errors.date}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="field-time" className="block text-sm font-medium text-slate-800">
                  Time <span className="text-rose-600" aria-hidden="true">*</span>
                </label>
                <div className="relative mt-1.5">
                  <ClockIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    id="field-time"
                    name="time"
                    required
                    value={values.time}
                    onChange={(event) => update("time", event.target.value)}
                    onBlur={() => setTouched((current) => ({ ...current, time: true }))}
                    aria-invalid={showError("time")}
                    aria-describedby={showError("time") ? "time-error" : undefined}
                    className={`${inputClass(showError("time"))} appearance-none pl-9 pr-10`}
                  >
                    <option value="">Select a time</option>
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {formatSlot(slot)}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
                {showError("time") && (
                  <p id="time-error" className="mt-1.5 text-sm text-rose-700">
                    {errors.time}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-brand-100 pt-6">
            <h3 className="text-base font-semibold text-slate-900">Visit details</h3>

            <div className="mt-4">
              <label htmlFor="field-reason" className="block text-sm font-medium text-slate-800">
                Reason for visit <span className="text-rose-600" aria-hidden="true">*</span>
              </label>
              <div className="relative mt-1.5">
                <select
                  id="field-reason"
                  name="reason"
                  required
                  value={values.reason}
                  onChange={(event) => update("reason", event.target.value)}
                  onBlur={() => setTouched((current) => ({ ...current, reason: true }))}
                  aria-invalid={showError("reason")}
                  aria-describedby={showError("reason") ? "reason-error" : undefined}
                  className={`${inputClass(showError("reason"))} appearance-none pr-10`}
                >
                  <option value="">Select a reason</option>
                  {reasonsForVisit.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              {showError("reason") && (
                <p id="reason-error" className="mt-1.5 text-sm text-rose-700">
                  {errors.reason}
                </p>
              )}
            </div>

            <div className="mt-5">
              <label htmlFor="field-notes" className="block text-sm font-medium text-slate-800">
                Notes <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="field-notes"
                name="notes"
                rows={3}
                maxLength={300}
                value={values.notes}
                onChange={(event) => update("notes", event.target.value)}
                aria-invalid={showError("notes")}
                aria-describedby={showError("notes") ? "notes-error" : "notes-hint"}
                className={`mt-1.5 resize-y ${inputClass(showError("notes"))}`}
                placeholder="Anything the doctor should know? (e.g. current medications, recent tests)"
              />
              <div className="mt-1.5 flex items-start justify-between gap-3">
                <p id="notes-hint" className="text-xs text-slate-500">
                  Up to 300 characters. Keep it brief; the doctor will review it before the visit.
                </p>
                <span className="shrink-0 text-xs tabular-nums text-slate-400">
                  {values.notes.length}/300
                </span>
              </div>
              {showError("notes") && (
                <p id="notes-error" className="mt-1.5 text-sm text-rose-700">
                  {errors.notes}
                </p>
              )}
            </div>
          </div>

          {errors.form && (
            <div
              role="alert"
              className="mt-6 flex gap-2.5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800 ring-1 ring-rose-200"
            >
              <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{errors.form}</p>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === "submitting" && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
              )}
              {status === "submitting" ? "Sending request…" : "Request appointment"}
            </button>
            <p className="text-xs text-slate-500">
              You&apos;ll get a confirmation and a reminder before your visit.
            </p>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-brand-100">
            <h2 className="text-base font-semibold text-slate-900">Your summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Doctor</dt>
                <dd className="text-right font-medium text-slate-900">
                  {selectedDoctor?.name ?? "Not selected"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">When</dt>
                <dd className="text-right font-medium text-slate-900">
                  {values.date ? `${formatDate(values.date)} · ${formatTime(values.time)}` : "Not selected"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Reason</dt>
                <dd className="text-right font-medium text-slate-900">{values.reason || "Not selected"}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl bg-brand-50/70 p-5 ring-1 ring-brand-100">
            <h2 className="text-base font-semibold text-slate-900">Before you visit</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                          <li className="flex gap-2">
                            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                            Bring a photo ID and any relevant medical records or a medicine list.
                          </li>
                          <li className="flex gap-2">
                            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                            Arrive a few minutes early for check-in.
                          </li>
                          <li className="flex gap-2">
                            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                            Any preparation instructions will be included in your confirmation.
                          </li>
                        </ul>
                      </div>

                      <div className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-brand-100">
                        <h2 className="text-base font-semibold text-slate-900">Need help?</h2>
                        <p className="mt-1.5 text-sm text-slate-600">
                          Call the clinic and we&apos;ll assist with your appointment.
                        </p>
                        <a
                          href={`tel:${clinic.phoneHref}`}
                          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800"
                        >
                          <PhoneIcon className="h-4 w-4" />
                          {clinic.phone}
                        </a>
                        <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                          <ClockIcon className="h-3.5 w-3.5" />
                          {clinic.hours}
                        </p>
                      </div>
        </aside>
      </div>
    </section>
  );
}