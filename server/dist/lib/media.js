"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.media = media;
exports.allMedia = allMedia;
exports.resolveImage = resolveImage;
const media_generated_json_1 = __importDefault(require("../data/media.generated.json"));
const media_sources_json_1 = __importDefault(require("../data/media-sources.json"));
const manifest = media_generated_json_1.default;
const assets = Object.fromEntries(media_sources_json_1.default
    .filter((s) => manifest[s.slug])
    .map((s) => [s.slug, { ...manifest[s.slug], slug: s.slug, alt: s.alt, caption: s.caption, category: s.category }]));
/** Look up a curated photo by slug. */
function media(slug) {
    const asset = assets[slug];
    if (!asset)
        throw new Error(`Unknown media slug "${slug}"`);
    return asset;
}
function allMedia() {
    return Object.values(assets);
}
/** Resolve a stored image reference (media slug or absolute URL) to dimensions/blur when known. */
function resolveImage(ref) {
    if (!ref)
        return null;
    return assets[ref] ?? Object.values(assets).find((a) => a.src === ref) ?? null;
}
