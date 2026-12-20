import type { Metadata } from "next";
import BookingForm from "@/components/BookingForm";
import { clinic } from "@/lib/clinic";

export const metadata: Metadata = {
  title: `Book Appointment | ${clinic.name}`,
  description:
    "Book a general physician consultation with Dr. Abhhimanyu Singh at our JP Nagar, Bangalore clinic.",
};

export default function BookingPage() {
  return (
    <>
      <section className="border-b border-brand-100 bg-brand-50/40">
        <div className="shell py-10 sm:py-14">
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Book an appointment
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Choose a time that works for a general physician consultation with Dr. Abhhimanyu Singh. We&apos;ll confirm your appointment as soon as we can.
          </p>
        </div>
      </section>
      <BookingForm />
    </>
  );
}