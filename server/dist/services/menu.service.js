"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMenu = getMenu;
exports.listCategories = listCategories;
exports.getCategoryBySlug = getCategoryBySlug;
exports.getFeaturedDishes = getFeaturedDishes;
exports.getDishesByTag = getDishesByTag;
exports.searchDishes = searchDishes;
exports.getMenuStats = getMenuStats;
const db_1 = require("../lib/db");
const media_1 = require("../lib/media");
const dishInclude = {
    priceOptions: { orderBy: { displayOrder: "asc" } },
    category: { select: { slug: true, name: true } },
};
function toImage(src, alt, fallbackAlt) {
    if (!src)
        return null;
    const known = (0, media_1.resolveImage)(src);
    return {
        src,
        alt: alt ?? known?.alt ?? fallbackAlt,
        width: known?.width ?? 1600,
        height: known?.height ?? 1067,
        blurDataUrl: known?.blurDataUrl,
    };
}
function toDish(d) {
    return {
        id: d.id,
        name: d.name,
        slug: d.slug,
        description: d.description,
        price: d.price,
        priceNote: d.priceNote,
        options: (d.priceOptions ?? []).map((o) => ({ label: o.label, price: o.price, priceNote: o.priceNote })),
        image: toImage(d.image, d.imageAlt, d.name),
        tags: d.tags ?? [],
        allergens: d.allergens ?? [],
        isFeatured: d.isFeatured,
        categorySlug: d.category.slug,
        categoryName: d.category.name,
        isVegetarian: d.isVegetarian,
    };
}
const availableDish = { isAvailable: true, category: { isActive: true } };
/** All active categories with their available dishes — the full menu. */
async function getMenu() {
    const categories = await db_1.db.menuCategory.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: "asc" },
        include: {
            dishes: { where: { isAvailable: true }, orderBy: { displayOrder: "asc" }, include: dishInclude },
        },
    });
    return categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        image: toImage(c.image, c.imageAlt, c.name),
        dishes: c.dishes.map(toDish),
    }));
}
async function listCategories() {
    const rows = await db_1.db.menuCategory.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: "asc" },
        select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            image: true,
            imageAlt: true,
            _count: { select: { dishes: { where: { isAvailable: true } } } },
        },
    });
    return rows.map(({ _count, image, imageAlt, ...c }) => ({
        ...c,
        image: toImage(image, imageAlt, c.name),
        dishCount: _count.dishes,
    }));
}
async function getCategoryBySlug(slug) {
    const c = await db_1.db.menuCategory.findFirst({
        where: { slug, isActive: true },
        include: { dishes: { where: { isAvailable: true }, orderBy: { displayOrder: "asc" }, include: dishInclude } },
    });
    if (!c)
        return null;
    return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        image: toImage(c.image, c.imageAlt, c.name),
        dishes: c.dishes.map(toDish),
    };
}
async function getFeaturedDishes() {
    const rows = await db_1.db.dish.findMany({
        where: { ...availableDish, isFeatured: true },
        orderBy: [{ category: { displayOrder: "asc" } }, { displayOrder: "asc" }],
        include: dishInclude,
    });
    return rows.map(toDish);
}
async function getDishesByTag(tag) {
    const rows = await db_1.db.dish.findMany({
        where: { ...availableDish, tags: { has: tag } },
        orderBy: [{ category: { displayOrder: "asc" } }, { displayOrder: "asc" }],
        include: dishInclude,
    });
    return rows.map(toDish);
}
async function searchDishes(query, limit = 30) {
    const q = query.trim().slice(0, 60);
    if (q.length < 2)
        return [];
    const rows = await db_1.db.dish.findMany({
        where: {
            ...availableDish,
            OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }],
        },
        orderBy: [{ category: { displayOrder: "asc" } }, { displayOrder: "asc" }],
        take: limit,
        include: dishInclude,
    });
    return rows.map(toDish);
}
async function getMenuStats() {
    const [dishes, categories] = await Promise.all([
        db_1.db.dish.count({ where: availableDish }),
        db_1.db.menuCategory.count({ where: { isActive: true } }),
    ]);
    return { dishes, categories };
}
