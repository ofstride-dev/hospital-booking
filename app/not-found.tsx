import type { Metadata } from "next";
import { clinic } from "@/lib/clinic";

export const metadata: Metadata = {
  title: `Page not found | ${clinic.name}`,
  description: "The page you were looking for could not be found.",
};

export default function NotFound() {
  return (
    <section className="shell py-20 sm:py-28">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-slate-600">
          The link may be outdated or the page may have moved. Try searching for
          what you need, or head back to the home page.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Back to home
          </a>
          <a
            href="/book"
            className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-800 ring-1 ring-brand-200 transition hover:bg-brand-50"
          >
            Book an appointment
          </a>
        </div>
      </div>
    </section>
  );
}