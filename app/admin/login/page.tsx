import type { Metadata } from "next";
import Link from "next/link";
import AdminLogin from "@/components/AdminLogin";
import { LockIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Admin sign in | Dr. Abhhimanyu's Family Care Clinic",
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-[2rem] bg-white p-6 shadow-lift ring-1 ring-brand-100 sm:p-8">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700">
            <LockIcon className="h-5 w-5" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
            Admin sign in
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in to manage bookings and review OmniDimension call outcomes.
          </p>
          <AdminLogin />
        </div>
        <p className="mt-4 text-center text-xs text-slate-500">
          <Link href="/" className="font-medium text-brand-700 hover:underline">
            ← Back to the clinic site
          </Link>
        </p>
      </div>
    </main>
  );
}