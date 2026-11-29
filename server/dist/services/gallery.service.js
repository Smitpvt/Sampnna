"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGalleryImages = getGalleryImages;
const db_1 = require("../lib/db");
async function getGalleryImages(category) {
    const rows = await db_1.db.galleryImage.findMany({
        where: { isPublished: true, ...(category ? { category } : {}) },
        orderBy: { displayOrder: "asc" },
    });
    return rows.map((r) => ({
        id: r.id,
        src: r.imageUrl,
        alt: r.altText,
        caption: r.caption,
        category: r.category,
        width: r.width,
        height: r.height,
        blurDataUrl: r.blurDataUrl,
    }));
}
