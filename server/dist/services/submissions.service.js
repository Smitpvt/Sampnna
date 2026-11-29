"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recentSubmissionCount = recentSubmissionCount;
exports.createReservationRequest = createReservationRequest;
exports.publicReservationReceipt = publicReservationReceipt;
exports.createContactEnquiry = createContactEnquiry;
const node_crypto_1 = require("node:crypto");
const db_1 = require("../lib/db");
const time_1 = require("../lib/time");
const WINDOW_MS = 60 * 60 * 1000;
/** Per hashed IP, per hour — durable across process restarts. */
const HOURLY_LIMIT = { reservation: 5, contact: 5 };
async function recentSubmissionCount(kind, ipHash) {
    const since = new Date(Date.now() - WINDOW_MS);
    const where = { ipHash, createdAt: { gte: since } };
    const count = kind === "reservation" ? await db_1.db.reservation.count({ where }) : await db_1.db.contactEnquiry.count({ where });
    return { count, limited: count >= HOURLY_LIMIT[kind] };
}
/**
 * Stores a reservation REQUEST. Status is always PENDING: nothing here
 * checks table availability, so nothing here may claim a confirmation.
 */
async function createReservationRequest(input, ipHash) {
    // Same guest, same slot, already pending → don't create a duplicate.
    const existing = await db_1.db.reservation.findFirst({
        where: {
            email: input.email,
            date: new Date(`${input.date}T00:00:00Z`),
            time: input.time,
            status: { in: ["PENDING", "CONFIRMED"] },
        },
        select: { id: true, status: true },
    });
    if (existing)
        return { id: existing.id, status: existing.status, duplicate: true };
    const row = await db_1.db.reservation.create({
        data: {
            guestName: input.guestName,
            email: input.email,
            phone: input.phone,
            date: new Date(`${input.date}T00:00:00Z`),
            time: input.time,
            guestCount: input.guestCount,
            specialRequests: input.specialRequests || null,
            status: "PENDING",
            ipHash,
        },
        select: { id: true, status: true },
    });
    return { ...row, duplicate: false, startsAt: (0, time_1.restaurantInstant)(input.date, input.time).toISOString() };
}
/** Opaque reference shaped like a Prisma cuid ("c" + 24 base-36 chars). */
function opaqueRef() {
    const bytes = (0, node_crypto_1.randomBytes)(24);
    let out = "c";
    for (const b of bytes)
        out += (b % 36).toString(36);
    return out;
}
/**
 * What the public API returns for a reservation request. A duplicate never echoes
 * the existing booking's id or status: both cases look like a new PENDING request.
 */
function publicReservationReceipt(result) {
    return { id: result.duplicate ? opaqueRef() : result.id, status: "PENDING" };
}
async function createContactEnquiry(input, ipHash) {
    return db_1.db.contactEnquiry.create({
        data: { name: input.name, email: input.email, phone: input.phone ?? null, message: input.message, ipHash },
        select: { id: true, status: true },
    });
}
