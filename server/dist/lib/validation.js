"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactSchema = exports.reservationSchema = exports.clean = void 0;
exports.fieldErrors = fieldErrors;
const zod_1 = require("zod");
const site_1 = require("../config/site");
const time_1 = require("./time");
/** Trim, drop control characters and collapse runs of whitespace. */
const clean = (value, { multiline = false } = {}) => {
    const stripped = value.replace(multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, "");
    return (multiline ? stripped.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : stripped.replace(/\s+/g, " ")).trim();
};
exports.clean = clean;
const text = (min, max, label) => zod_1.z
    .string({ error: `Please enter your ${label}.` })
    .transform((v) => (0, exports.clean)(v))
    .pipe(zod_1.z
    .string()
    .min(1, `Please enter your ${label}.`)
    .min(min, `${label[0].toUpperCase()}${label.slice(1)} is too short.`)
    .max(max, `Please keep this under ${max} characters.`));
const email = zod_1.z
    .string({ error: "Please enter your email address." })
    .transform((v) => (0, exports.clean)(v).toLowerCase())
    .pipe(zod_1.z.string().min(1, "Please enter your email address.").pipe(zod_1.z.email("Please enter a valid email address.").max(254)));
/** Indian or international numbers: digits with optional +, spaces, dashes, brackets. */
const phone = zod_1.z
    .string({ error: "Please enter a phone number." })
    .transform((v) => (0, exports.clean)(v))
    .pipe(zod_1.z
    .string()
    .min(1, "Please enter a phone number.")
    .regex(/^\+?[\d\s\-()]{7,20}$/, "Please enter a valid phone number.")
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Please include the full number (at least 10 digits)."));
/** Anti-spam fields every public form carries. */
const antiSpam = {
    /** Honeypot: hidden from people, often filled by bots. Must be empty. */
    website: zod_1.z.string().max(0).optional().or(zod_1.z.literal("")),
    /** Epoch ms when the form was rendered. */
    startedAt: zod_1.z.coerce.number().int().positive(),
};
const SLOTS = new Set((0, time_1.reservationSlots)());
exports.reservationSchema = zod_1.z
    .object({
    guestName: text(2, 120, "name"),
    email,
    phone,
    date: zod_1.z.string({ error: "Please choose a date." }).regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date."),
    time: zod_1.z.string({ error: "Please choose a time." }).refine((v) => SLOTS.has(v), "Please choose a time."),
    guestCount: zod_1.z.coerce
        .number({ error: "Please choose the number of guests." })
        .int()
        .min(site_1.reservationRules.minGuests, "Please choose the number of guests.")
        .max(site_1.reservationRules.maxGuests, `For more than ${site_1.reservationRules.maxGuests} guests, please call us.`),
    specialRequests: zod_1.z
        .string()
        .optional()
        .transform((v) => (v ? (0, exports.clean)(v, { multiline: true }) : undefined))
        .pipe(zod_1.z.string().max(1000, "Please keep requests under 1000 characters.").optional()),
    ...antiSpam,
})
    .superRefine((v, ctx) => {
    const today = (0, time_1.restaurantNow)().date;
    if (Number.isNaN(Date.parse(`${v.date}T00:00:00Z`))) {
        ctx.addIssue({ code: "custom", path: ["date"], message: "Please choose a valid date." });
        return;
    }
    if (v.date < today) {
        ctx.addIssue({ code: "custom", path: ["date"], message: "That date has already passed." });
        return;
    }
    if (v.date > (0, time_1.addDays)(today, site_1.reservationRules.maxDaysAhead)) {
        ctx.addIssue({ code: "custom", path: ["date"], message: `We take requests up to ${site_1.reservationRules.maxDaysAhead} days ahead.` });
        return;
    }
    if (SLOTS.has(v.time)) {
        const earliest = Date.now() + site_1.reservationRules.minLeadMinutes * 60_000;
        if ((0, time_1.restaurantInstant)(v.date, v.time).getTime() < earliest) {
            ctx.addIssue({ code: "custom", path: ["time"], message: "Please choose a time at least an hour from now." });
        }
    }
});
exports.contactSchema = zod_1.z.object({
    name: text(2, 120, "name"),
    email,
    phone: zod_1.z
        .string()
        .optional()
        .transform((v) => (v ? (0, exports.clean)(v) : undefined))
        .pipe(zod_1.z.union([zod_1.z.undefined(), zod_1.z.literal(""), zod_1.z.string().regex(/^\+?[\d\s\-()]{7,20}$/, "Please enter a valid phone number.")]))
        .transform((v) => v || undefined),
    message: zod_1.z
        .string({ error: "Please write a message." })
        .transform((v) => (0, exports.clean)(v, { multiline: true }))
        .pipe(zod_1.z.string().min(10, "Please write a little more (at least 10 characters).").max(2000, "Please keep this under 2000 characters.")),
    ...antiSpam,
});
function fieldErrors(error) {
    const out = {};
    for (const issue of error.issues) {
        const key = String(issue.path[0] ?? "form");
        out[key] ??= issue.message;
    }
    return out;
}
