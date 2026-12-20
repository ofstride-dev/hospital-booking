import Link from "next/link";
import type { Doctor } from "@/lib/doctors";
import { ArrowRightIcon } from "./icons";

export default function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <article className="group flex h-full flex-col rounded-3xl bg-white p-6 shadow-lift ring-1 ring-brand-100 sm:p-7">
      <div className="flex items-start gap-4">
        {doctor.photo ? (
          <img
            src={doctor.photo}
            alt={`Photo of ${doctor.name}`}
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-2xl object-cover"
          />
        ) : (
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand-100 text-lg font-semibold text-brand-800">
            {doctor.initials}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="text-xl font-semibold text-slate-900">{doctor.name}</h3>
          <p className="mt-1 text-sm font-medium text-brand-700">{doctor.specialty}</p>
        </div>
      </div>

      {doctor.bio && (
        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">{doctor.bio}</p>
      )}

      <Link
        href={`/book?doctor=${doctor.id}`}
        className="mt-5 inline-flex items-center justify-between gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-100"
      >
        Book with {doctor.firstName}
        <ArrowRightIcon className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}