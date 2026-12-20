import type { Metadata } from "next";
import Link from "next/link";
import DoctorCard from "@/components/DoctorCard";
import {
  ArrowRightIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "@/components/icons";
import { doctors } from "@/lib/doctors";
import { clinic } from "@/lib/clinic";

export const metadata: Metadata = {
  title: `Doctors | ${clinic.name}`,
  description:
    "Dr. Abhhimanyu Singh, General Physician at Dr. Abhhimanyu's Family Care Clinic, JP Nagar 9th Phase, Bangalore.",
};

export default function DoctorsPage() {
  const doctor = doctors[0];

  return (
    <>
      <section className="border-b border-brand-100 bg-brand-50/50">
        <div className="shell py-12 sm:py-16">
          <p className="text-sm font-semibold text-brand-700">Your doctor</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {doctor.name}
          </h1>
          <p className="mt-4 max-w-2xl text-slate-600">
            {doctor.specialty} at {clinic.name}, JP Nagar 9th Phase, Bangalore.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/book"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Book an appointment
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <a
              href={`tel:${clinic.phoneHref}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-800 ring-1 ring-brand-200 transition hover:bg-brand-50"
            >
              <PhoneIcon className="h-4 w-4 text-brand-700" />
              Call {clinic.phone}
            </a>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="shell grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
          <DoctorCard doctor={doctor} />

          <div className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-brand-100 sm:p-7">
            <h2 className="text-lg font-semibold text-slate-900">Clinic details</h2>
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
            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              Questions? Contact us
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-brand-100 bg-brand-50/40 py-10 sm:py-12">
        <div className="shell flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <h2 className="text-xl font-semibold text-slate-900">Prefer to talk?</h2>
            <p className="mt-1 text-sm text-slate-600">
              Call the clinic or send a message and we&apos;ll help you with your next step.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            Contact us
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}