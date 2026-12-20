import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import {
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "@/components/icons";
import { clinic } from "@/lib/clinic";

export const metadata: Metadata = {
  title: `Contact | ${clinic.name}`,
  description:
    "Contact Dr. Abhhimanyu's Family Care Clinic in JP Nagar 9th Phase, Bangalore, with questions about appointments, billing, or visiting us.",
};

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-brand-100 bg-brand-50/40">
        <div className="shell py-12 sm:py-16">
          <p className="text-sm font-semibold text-brand-700">Contact</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Contact us
          </h1>
          <p className="mt-4 max-w-2xl text-slate-600">
            Questions about an appointment, billing, or visiting us? Send a note
            and we&apos;ll reply as soon as we can.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="shell grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <div className="space-y-4">
            <div
              role="alert"
              className="flex gap-3 rounded-2xl bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-200"
            >
              <PhoneIcon className="mt-0.5 h-5 w-5 shrink-0" />
              <p>
                <strong className="font-semibold">Medical emergency?</strong> Call{" "}
                112 (or 108 for ambulance) now. Please don&apos;t use this form.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-brand-100">
              <h2 className="text-base font-semibold text-slate-900">Contact details</h2>
              <ul className="mt-4 space-y-4 text-sm">
                <li className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <PhoneIcon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-slate-500">Phone</span>
                    <a
                      href={`tel:${clinic.phoneHref}`}
                      className="font-medium text-slate-900 hover:text-brand-700"
                    >
                      {clinic.phone}
                    </a>
                    <span className="block text-xs text-slate-500">
                      For appointments and general questions
                    </span>
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <MailIcon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-slate-500">Email</span>
                    <a
                      href={`mailto:${clinic.email}`}
                      className="break-words font-medium text-slate-900 hover:text-brand-700"
                    >
                      {clinic.email}
                    </a>
                    <span className="block text-xs text-slate-500">For non-urgent questions</span>
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <MapPinIcon className="h-4 w-4" />
                  </span>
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
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <ClockIcon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-slate-500">Reception hours</span>
                    <span className="font-medium text-slate-900">{clinic.hours}</span>
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-brand-50/70 p-5 ring-1 ring-brand-100">
              <h2 className="text-base font-semibold text-slate-900">What to expect</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                <li>• We&apos;ll reply as soon as we can.</li>
                <li>• For urgent concerns, call the clinic or emergency services, not this form.</li>
                <li>• Billing questions are easier with your booking reference handy.</li>
              </ul>
            </div>
          </div>

          <ContactForm />
        </div>
      </section>
    </>
  );
}