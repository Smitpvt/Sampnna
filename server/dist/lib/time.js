"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reservationSlots = reservationSlots;
exports.restaurantNow = restaurantNow;
exports.restaurantInstant = restaurantInstant;
exports.addDays = addDays;
exports.formatSlot = formatSlot;
const site_1 = require("../config/site");
const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
};
const pad = (n) => String(n).padStart(2, "0");
/** All bookable "HH:MM" slots within the configured window. */
function reservationSlots() {
    const out = [];
    for (let t = toMinutes(site_1.reservationRules.firstSlot); t <= toMinutes(site_1.reservationRules.lastSlot); t += site_1.reservationRules.slotMinutes) {
        out.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
    }
    return out;
}
/** Wall-clock "now" in the restaurant's time zone (IST has no DST). */
function restaurantNow(now = new Date()) {
    const local = new Date(now.getTime() + site_1.reservationRules.utcOffsetMinutes * 60_000);
    return {
        date: local.toISOString().slice(0, 10),
        minutes: local.getUTCHours() * 60 + local.getUTCMinutes(),
    };
}
/** UTC instant for a restaurant-local date ("YYYY-MM-DD") and time ("HH:MM"). */
function restaurantInstant(date, time) {
    const [y, mo, d] = date.split("-").map(Number);
    return new Date(Date.UTC(y, mo - 1, d) + (toMinutes(time) - site_1.reservationRules.utcOffsetMinutes) * 60_000);
}
function addDays(date, days) {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}
function formatSlot(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    const suffix = h >= 12 ? "pm" : "am";
    return `${((h + 11) % 12) + 1}:${pad(m)} ${suffix}`;
}
