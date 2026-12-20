export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "reschedule_requested",
  "no_answer",
  "cancelled",
  "completed",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export function statusLabel(status: string): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "confirmed":
      return "Confirmed";
    case "reschedule_requested":
      return "Reschedule requested";
    case "no_answer":
      return "No answer";
    case "cancelled":
      return "Cancelled";
    case "completed":
      return "Completed";
    default:
      return status || "Unknown";
  }
}

export function statusClasses(status: string): string {
  const value = status.toLowerCase();
  if (value === "confirmed" || value === "completed") {
    return "bg-emerald-50 text-emerald-800 ring-emerald-200";
  }
  if (value === "reschedule_requested") {
    return "bg-amber-50 text-amber-900 ring-amber-200";
  }
  if (value === "no_answer" || value === "cancelled") {
    return "bg-rose-50 text-rose-800 ring-rose-200";
  }
  return "bg-slate-100 text-slate-700 ring-slate-200";
}