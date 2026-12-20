import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { clinic } from "@/lib/clinic";

export const metadata: Metadata = {
  title: `${clinic.name} | General Physician, Bangalore`,
  description:
    "Book appointments with Dr. Abhhimanyu Singh for general physician care at our clinic in JP Nagar 9th Phase, Bangalore.",
  applicationName: clinic.name,
  keywords: [
    "general physician",
    "JP Nagar Bangalore",
    "family care clinic",
    "doctor appointment",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-slate-900 focus:shadow-lg"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}