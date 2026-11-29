"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublishedTestimonials = getPublishedTestimonials;
const db_1 = require("../lib/db");
/** Published testimonials from the database, separated by source. */
async function getPublishedTestimonials() {
    const rows = await db_1.db.testimonial.findMany({
        where: { isPublished: true },
        orderBy: [{ reviewDate: "desc" }, { createdAt: "desc" }],
        take: 12,
    });
    return rows.map((r) => ({
        id: r.id,
        authorName: r.authorName,
        rating: r.rating,
        text: r.reviewText,
        date: r.reviewDate?.toISOString() ?? null,
        source: r.source === "GOOGLE" && r.isVerified ? "GOOGLE" : "ADMIN",
        sourceUrl: r.sourceUrl,
    }));
}
