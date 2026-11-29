import { site } from "@/config/site";
import { formatSlot } from "@/lib/time";

export type TableEnquiry = {
  guestName: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  guestCount: string;
  specialRequests: string;
};

/** "2026-12-06" → "Sun, 6 Dec 2026", read as a calendar date (no time-zone shift). */
function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The message a guest sends to the restaurant's WhatsApp for a table. */
export function tableEnquiryMessage(e: TableEnquiry) {
  const guests = Number(e.guestCount);
  const lines = [
    `Hello ${site.name}, I'd like to reserve a table.`,
    "",
    `Name: ${e.guestName.trim()}`,
    `Phone: ${e.phone.trim()}`,
    `Email: ${e.email.trim()}`,
    `Date: ${formatDate(e.date)}`,
    `Time: ${formatSlot(e.time)}`,
    `Guests: ${guests} ${guests === 1 ? "guest" : "guests"}`,
  ];
  if (e.specialRequests.trim()) lines.push(`Special requests: ${e.specialRequests.trim()}`);
  lines.push("", "Please confirm my reservation. Thank you!");
  return lines.join("\n");
}

/** Opens a chat with the restaurant with `text` already typed in; the guest taps Send. */
export function whatsappUrl(text: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}
