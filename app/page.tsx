import Link from "next/link";
import type { Metadata } from "next";
import DoctorCard from "@/components/DoctorCard";
import { doctors } from "@/lib/doctors";
import { clinic } from "@/lib/clinic";
import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "@/components/icons";

export const metadata: Metadata = {
  title: `Home | ${clinic.name}`,
  description:
    "Book a general physician consultation with Dr. Abhhimanyu Singh at our clinic in JP Nagar 9th Phase, Bangalore.",
};

const steps = [
  {
    number: "01",
    title: "Choose a time",
    text: "Select General Physician and a date and time that work for you.",
  },
  {
    number: "02",
    title: "Add your details",
    text: "Share your name, phone, and the reason for your visit. It takes less than a minute.",
  },
  {
    number: "03",
    title: "Get confirmed",
    text: "We'll confirm your appointment and let you know what to bring.",
  },
];

export default function HomePage() {
  const doctor = doctors[0];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-brand-100/70 bg-white">
        <div className="shell py-14 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-4xl">
            <Link
              href="/book"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:w-auto"
            >
              Book an appointment
              <ArrowRightIcon className="h-4 w-4" />
            </Link>

            <h1 className="mt-6 max-w-3xl text-5xl font-semibold tracking-tight text-slate-900 sm:text-6xl lg:text-7xl lg:leading-[1.02]">
              Care that fits around your day.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Visit Dr. Abhhimanyu Singh for general physician consultations at our
              clinic in JP Nagar 9th Phase, Bangalore.
            </p>
          </div>
        </div>
      </section>

      {/* General physician + clinic details */}
      <section
        className="border-t border-brand-100/70 bg-brand-50/40 py-16 sm:py-20"
        aria-labelledby="services-heading"
      >
        <div className="shell grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-brand-700">General Physician</p>
            <h2
              id="services-heading"
              className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              Care for everyday health concerns.
            </h2>
            <p className="mt-4 max-w-xl text-slate-600">
              Dr. Abhhimanyu Singh provides general physician consultations at our
              clinic in JP Nagar 9th Phase, Bangalore. Book for an illness, a
              check-up, or a follow-up.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              <li className="flex gap-2.5">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Consultation for an illness or health concern.
              </li>
              <li className="flex gap-2.5">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Routine check-ups and follow-up visits.
              </li>
              <li className="flex gap-2.5">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Clear guidance on what to bring and what to expect next.
              </li>
            </ul>

            <Link
              href="/book"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >
              Book a consultation
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lift ring-1 ring-brand-100 sm:p-7">
            <h3 className="text-lg font-semibold text-slate-900">Clinic details</h3>
            <ul className="mt-4 space-y-4 text-sm">
              <li className="flex gap-3">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span className="min-w-0">
                  <span className="block text-slate-500">Address</span>
                  <span className="font-medium text-slate-900">
                    {clinic.addressLines[0]}
                    <br />
                    {clinic.addressLines[1]}
                  </span>
                </span>
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span className="min-w-0">
                  <span className="block text-slate-500">Phone</span>
                  <a
                    href={`tel:${clinic.phoneHref}`}
                    className="font-medium text-slate-900 hover:text-brand-700"
                  >
                    {clinic.phone}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span className="min-w-0">
                  <span className="block text-slate-500">Email</span>
                  <a
                    href={`mailto:${clinic.email}`}
                    className="break-words font-medium text-slate-900 hover:text-brand-700"
                  >
                    {clinic.email}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span className="min-w-0">
                  <span className="block text-slate-500">Hours</span>
                  <span className="font-medium text-slate-900">{clinic.hours}</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Doctor */}
      <section className="py-16 sm:py-20" aria-labelledby="doctor-heading">
        <div className="shell grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold text-brand-700">Your doctor</p>
            <h2
              id="doctor-heading"
              className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              Meet {doctor.name}
            </h2>
            <p className="mt-4 text-slate-600">{doctor.bio}</p>
            <Link
              href="/doctors"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              View doctor details
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          <DoctorCard doctor={doctor} />
        </div>
      </section>

      {/* How it works */}
      <section
        className="border-t border-brand-100/70 bg-brand-50/40 py-16 sm:py-20"
        aria-labelledby="how-heading"
      >
        <div className="shell">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-brand-700">How booking works</p>
            <h2
              id="how-heading"
              className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              Three steps, one less thing to worry about
            </h2>
          </div>

          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <li
                key={step.number}
                className="relative rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
              >
                <span className="text-sm font-semibold text-brand-600">{step.number}</span>
                <h3 className="mt-3 text-lg font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20">
        <div className="shell">
          <div className="relative overflow-hidden rounded-3xl bg-brand-700 px-6 py-12 text-center sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-sky-300/20 blur-2xl"
            />
            <div className="relative">
              <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Ready when you are.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-base text-brand-100">
                Book a general physician consultation or call the clinic at{" "}
                {clinic.phone}.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/book"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-50 sm:w-auto"
                >
                  Book an appointment
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href={`tel:${clinic.phoneHref}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
                >
                  Call {clinic.phoneDisplay}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}