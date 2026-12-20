export type Doctor = {
  id: string;
  name: string;
  firstName: string;
  specialty: string;
  initials: string;
  bio?: string;
  photo?: string;
};

export const doctors: Doctor[] = [
  {
    id: "dr-abhhimanyu-singh",
    name: "Dr. Abhhimanyu Singh",
    firstName: "Abhhimanyu",
    specialty: "General Physician",
    initials: "AS",
    bio: "General physician consultations at Dr. Abhhimanyu's Family Care Clinic, JP Nagar 9th Phase, Bangalore.",
    // Add a photo here once you place one in public/photos/, e.g. "/photos/doctor-abhhimanyu-singh.jpg".
  },
];

export const specialties = ["All", "General Physician"] as const;

export const reasonsForVisit = [
  "General check-up",
  "Follow-up visit",
  "New symptom or concern",
  "Prescription refill",
  "Second opinion",
  "Other",
];

export const timeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
];