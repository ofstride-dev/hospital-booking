"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { CheckCircleIcon, LockIcon, PhoneIcon } from "./icons";
import { clinic } from "@/lib/clinic";

type FormValues = {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormValues | "form", string>>;

const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT;

const emptyValues: FormValues = {
  name: "",
  email: "",
  phone: "",
  topic: "",
  message: "",
};

const topics = [
  "Appointment question",
  "Billing & insurance",
  "Prescriptions",
  "Hours & location",
  "Feedback",
  "Something else",
];

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your name.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (values.phone.trim()) {
    const digits = values.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      errors.phone = "Please enter a valid phone number, or leave it blank.";
    }
  }

  if (!values.topic) {
    errors.topic = "Please choose a topic.";
  }

  if (values.message.trim().length < 10) {
    errors.message = "Please add a little more detail (at least 10 characters).";
  }

  return errors;
}

function inputClass(hasError: boolean) {
  return [
    "w-full rounded-2xl border bg-white px-3.5 py-2.5 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400",
    hasError
      ? "border-rose-300 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
      : "border-brand-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10",
  ].join(" ");
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");

  const showError = (key: keyof FormValues) =>
    Boolean(errors[key] && (touched[key] || submitted));

  function update<K extends keyof FormValues>(key: K, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function resetForm() {
    setValues(emptyValues);
    setErrors({});
    setTouched({});
    setSubmitted(false);
    setStatus("idle");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstKey = (Object.keys(nextErrors) as (keyof FormValues)[])[0];
    if (firstKey) {
      document.getElementById(`contact-${firstKey}`)?.focus();
      return;
    }

    setStatus("submitting");

    try {
      if (ENDPOINT) {
        const response = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ form: "contact", ...values }),
        });
        if (!response.ok) throw new Error("Request failed");
      } else {
        await new Promise((resolve) => setTimeout(resolve, 700));
      }
      setStatus("success");
    } catch {
      setStatus("idle");
      setErrors({
        form: "Something went wrong while sending your message. Please try again, or call the clinic.",
      });
    }
  }

  if (status === "success") {
    const firstName = values.name.trim().split(/\s+/)[0] || "there";

    return (
      <div className="rounded-[2rem] bg-white p-6 shadow-lift ring-1 ring-brand-100 sm:p-8">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircleIcon className="h-7 w-7" />
        </span>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
          Thanks, {firstName}
        </h2>
        <p className="mt-2 text-slate-600">
          {ENDPOINT
            ? "Your message has been sent. Our team will reply within one business day."
            : "This is a demo confirmation — your message was not sent anywhere."}
        </p>

        {!ENDPOINT && (
          <div className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
            <LockIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Demo mode: connect <code className="rounded bg-white/70 px-1">NEXT_PUBLIC_FORM_ENDPOINT</code> at build time to deliver messages.
            </p>
          </div>
        )}

        <div className="mt-6 rounded-xl bg-brand-50/70 p-4 ring-1 ring-brand-100">
          <p className="text-xs font-medium uppercase tracking-wide text-brand-700">Topic</p>
          <p className="mt-1 text-sm font-medium text-slate-900">{values.topic}</p>
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-brand-700">Reply to</p>
          <p className="mt-1 text-sm font-medium text-slate-900">{values.email}</p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex flex-1 items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Send another message
          </button>
          <a
            href={`tel:${clinic.phoneHref}`}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-800 ring-1 ring-brand-200 transition hover:bg-brand-50"
          >
            <PhoneIcon className="h-4 w-4 text-brand-700" />
            {clinic.phone}
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="rounded-[2rem] bg-white p-5 shadow-soft ring-1 ring-brand-100 sm:p-7"
      aria-busy={status === "submitting"}
    >
      <h2 className="text-xl font-semibold tracking-tight text-slate-900">Send us a message</h2>
      <p className="mt-1 text-sm text-slate-500">
        We&apos;ll reply as soon as we can during clinic hours.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-slate-800">
            Name <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, name: true }))}
            aria-invalid={showError("name")}
            aria-describedby={showError("name") ? "contact-name-error" : undefined}
            className={`mt-1.5 ${inputClass(showError("name"))}`}
            placeholder="Ravi Kumar"
          />
          {showError("name") && (
            <p id="contact-name-error" className="mt-1.5 text-sm text-rose-700">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-slate-800">
            Email <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, email: true }))}
            aria-invalid={showError("email")}
            aria-describedby={showError("email") ? "contact-email-error" : undefined}
            className={`mt-1.5 ${inputClass(showError("email"))}`}
            placeholder="you@example.com"
          />
          {showError("email") && (
            <p id="contact-email-error" className="mt-1.5 text-sm text-rose-700">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-phone" className="block text-sm font-medium text-slate-800">
            Phone <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => update("phone", event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, phone: true }))}
            aria-invalid={showError("phone")}
            aria-describedby={showError("phone") ? "contact-phone-error" : undefined}
            className={`mt-1.5 ${inputClass(showError("phone"))}`}
            placeholder="98765 43210"
          />
          {showError("phone") && (
            <p id="contact-phone-error" className="mt-1.5 text-sm text-rose-700">
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-topic" className="block text-sm font-medium text-slate-800">
            Topic <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <div className="relative mt-1.5">
            <select
              id="contact-topic"
              name="topic"
              required
              value={values.topic}
              onChange={(event) => update("topic", event.target.value)}
              onBlur={() => setTouched((current) => ({ ...current, topic: true }))}
              aria-invalid={showError("topic")}
              aria-describedby={showError("topic") ? "contact-topic-error" : undefined}
              className={`${inputClass(showError("topic"))} appearance-none pr-10`}
            >
              <option value="">Choose a topic</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
          {showError("topic") && (
            <p id="contact-topic-error" className="mt-1.5 text-sm text-rose-700">
              {errors.topic}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="block text-sm font-medium text-slate-800">
            Message <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            value={values.message}
            onChange={(event) => update("message", event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, message: true }))}
            aria-invalid={showError("message")}
            aria-describedby={showError("message") ? "contact-message-error" : "contact-message-hint"}
            className={`mt-1.5 resize-y ${inputClass(showError("message"))}`}
            placeholder="How can we help? Include any relevant details, such as a patient name or appointment reference."
          />
          <p id="contact-message-hint" className="mt-1.5 text-xs text-slate-500">
            Please don&apos;t include sensitive medical details in this form.
          </p>
          {showError("message") && (
            <p id="contact-message-error" className="mt-1.5 text-sm text-rose-700">
              {errors.message}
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
          {status === "submitting" ? "Sending…" : "Send message"}
        </button>
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <LockIcon className="h-3.5 w-3.5" />
          We&apos;ll only use your details to reply.
        </p>
      </div>

      <p className="mt-4 text-center text-xs text-slate-500">
        Need a fast answer? Call{" "}
        <a href={`tel:${clinic.phoneHref}`} className="font-medium text-brand-700 hover:underline">
          {clinic.phone}
        </a>
        .
      </p>

      <p className="mt-3 text-center">
        <Link href="/book" className="text-sm font-medium text-brand-700 hover:underline">
          Book an appointment instead
        </Link>
      </p>
    </form>
  );
}