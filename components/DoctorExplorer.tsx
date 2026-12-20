"use client";

import { useMemo, useState } from "react";
import DoctorCard from "./DoctorCard";
import { doctors, specialties, type Doctor } from "@/lib/doctors";

export default function DoctorExplorer({ allDoctors }: { allDoctors: Doctor[] }) {
  const [active, setActive] = useState<string>("All");

  const filtered = useMemo(
    () =>
      active === "All"
        ? allDoctors
        : allDoctors.filter((doctor) => doctor.specialty === active),
    [allDoctors, active]
  );

  return (
    <div>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        <div className="flex w-max gap-2" role="group" aria-label="Filter doctors by specialty">
          {specialties.map((specialty) => {
            const isActive = specialty === active;
            return (
              <button
                key={specialty}
                type="button"
                onClick={() => setActive(specialty)}
                aria-pressed={isActive}
                className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-brand-200 bg-white text-slate-600 hover:border-brand-300 hover:bg-brand-50"
                }`}
              >
                {specialty}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-500">
        <p>
          Showing <span className="font-semibold text-slate-800">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "doctor" : "doctors"}
        </p>
        {active !== "All" && (
          <button
            type="button"
            onClick={() => setActive("All")}
            className="font-medium text-brand-700 hover:underline"
          >
            Show all doctors
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/60 p-8 text-center">
          <p className="font-medium text-slate-900">No doctors in this specialty yet.</p>
          <p className="mt-1 text-sm text-slate-600">
            Try another specialty or get in touch and we&apos;ll help you find the right care.
          </p>
        </div>
      )}
    </div>
  );
}