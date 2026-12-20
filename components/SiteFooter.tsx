import Link from "next/link";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "./icons";
import { clinic } from "@/lib/clinic";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Doctors" },
  { href: "/book", label: "Book appointment" },
  { href: "/contact", label: "Contact" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-brand-100 bg-brand-50/60 sm:mt-24">
      <div className="shell py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.jpg"
                alt=""
                width={52}
                height={52}
                className="h-[52px] w-[52px] rounded-xl ring-1 ring-brand-100"
              />
              <span className="leading-tight">
                <span className="block text-sm font-semibold text-slate-900">
                  {clinic.name}
                </span>
                <span className="block text-[11px] text-slate-500">
                  General Physician
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-600">
              General physician consultations in JP Nagar 9th Phase, Bangalore.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-slate-600 transition hover:text-brand-700">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Visit us</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex gap-2.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>
                  {clinic.addressLines[0]}
                  <br />
                  {clinic.addressLines[1]}
                </span>
              </li>
              <li className="flex gap-2.5">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <a href={`tel:${clinic.phoneHref}`} className="transition hover:text-brand-700">
                  {clinic.phone}
                </a>
              </li>
              <li className="flex gap-2.5">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <a href={`mailto:${clinic.email}`} className="break-words transition hover:text-brand-700">
                  {clinic.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Hours</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>{clinic.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-brand-200/70 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {clinic.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/dashboard" className="font-medium text-brand-700 hover:underline">
              Clinic dashboard
            </Link>
            <Link href="/admin" className="font-medium text-brand-700 hover:underline">
              Admin
            </Link>
          </div>
          <p>Medical emergency? Call 112 (or 108 for ambulance) in India.</p>
        </div>
      </div>
    </footer>
  );
}