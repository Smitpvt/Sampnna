"use client";

import clsx from "clsx";
import { type PointerEvent as ReactPointerEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/config/site";
import { COURSES } from "@/content/courses";
import type { CategoryDTO, DishDTO } from "@/types/content";
import s from "./MenuBook.module.css";
import { type Mode, PDF_PAGE_COUNT, PDF_SECTIONS, pageForSlug, pdfPageSrc, sectionForPage } from "./paginate";

/** Keep in step with --dur in MenuBook.module.css. */
const TURN_MS = 950;
const WIDE = "(min-width: 1024px)";

type Side = "left" | "right";
type Shade = "front" | "back" | "reveal" | null;

const amount = (n: number) => n.toLocaleString("en-IN");
const pad2 = (n: number) => String(n).padStart(2, "0");

/** 1-based printed page numbers. */
const PAGES = Array.from({ length: PDF_PAGE_COUNT }, (_, i) => i + 1);

/**
 * Pages already fetched and decoded. A turn mounts the pages it reveals; if
 * their images were still loading, the leaf would flash blank green and the
 * old page would linger until the new one arrived. Holding them here keeps
 * every turn instant.
 */
const decoded = new Map<number, HTMLImageElement>();
function preload(pages: number[]) {
  for (const n of pages) {
    if (n < 1 || n > PDF_PAGE_COUNT || decoded.has(n)) continue;
    const img = new window.Image();
    img.src = pdfPageSrc(n);
    img.decode().catch(() => {});
    decoded.set(n, img);
  }
}

/**
 * The menu as a page-turning book of the printed menu's own pages: two side by
 * side on desktop, one at a time on phones and tablets. Turn with the arrows,
 * a click or tap on a page, a swipe, or the keyboard (← →). ?course= and
 * ?category= open the book at that section.
 *
 * The pages are images, so the visual book is aria-hidden; the menu is also
 * rendered as a plain list for screen readers and search engines.
 */
export function MenuBook({ categories }: { categories: CategoryDTO[] }) {
  // null until mounted: the server HTML carries both layouts.
  const [view, setView] = useState<{ mode: Mode; start: number | null } | null>(null);
  // Page in view — keeps the reader's place when the layout switches.
  const place = useRef<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const course = COURSES.find((c) => c.slug === params.get("course"));
    const start = course
      ? (course.categories.map(pageForSlug).find((p) => p != null) ?? null)
      : pageForSlug(params.get("category"));

    const mq = window.matchMedia(WIDE);
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setView({ mode: mq.matches ? "spread" : "single", start });
    const update = () => setView({ mode: mq.matches ? "spread" : "single", start: place.current });
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const onPlace = useCallback((page: number | null) => {
    place.current = page;
  }, []);

  return (
    <div className={s.root}>
      <h1 className="sr-only">Sampann menu</h1>
      <div className={s.stage}>
        {view ? (
          <BookView key={view.mode} mode={view.mode} startPage={view.start} onPlace={onPlace} />
        ) : (
          <>
            {/* Server HTML / before hydration: both layouts, CSS shows the right one. */}
            <div className={s.wideOnly}>
              <BookView mode="spread" startPage={null} onPlace={onPlace} />
            </div>
            <div className={s.narrowOnly}>
              <BookView mode="single" startPage={null} onPlace={onPlace} />
            </div>
          </>
        )}
      </div>
      <PlainMenu categories={categories} />
    </div>
  );
}

/* ─── The book ──────────────────────────────────────────────────────────── */

function BookView({ mode, startPage, onPlace }: { mode: Mode; startPage: number | null; onPlace: (page: number | null) => void }) {
  const spread = mode === "spread";

  // Spread: page slots in pairs, an empty slot before the cover (it sits alone
  // on the right) and, if needed, after the last page.
  const slots = useMemo<(number | null)[]>(() => {
    if (!spread) return PAGES;
    const a: (number | null)[] = [null, ...PAGES];
    if (a.length % 2) a.push(null);
    return a;
  }, [spread]);
  const count = spread ? slots.length / 2 : slots.length;
  /** Position (spread or single page) that shows a 1-based page. */
  const posOf = (page: number) => (spread ? Math.floor(page / 2) : page - 1);

  const [pos, setPos] = useState(() => (startPage ? posOf(startPage) : 0));
  const [flip, setFlip] = useState<{ to: number } | null>(null);

  /** Pages shown at a position. */
  const pagesAt = (p: number) => (spread ? [slots[2 * p], slots[2 * p + 1]] : [slots[p]]).filter((n): n is number => n != null);

  // A turn waits for the pages it reveals to be decoded (instant when preloaded,
  // a moment on a long jump from the section picker), so it never shows a blank page.
  const [pending, setPending] = useState(false);
  const go = (to: number) => {
    const target = Math.max(0, Math.min(count - 1, to));
    if (flip || pending || target === pos) return;
    const pages = pagesAt(target);
    preload(pages);
    setPending(true);
    Promise.all(pages.map((n) => decoded.get(n)?.decode().catch(() => {}))).then(() => {
      setPending(false);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPos(target);
      else setFlip({ to: target });
    });
  };
  const goPage = (page: number) => go(posOf(page));

  useEffect(() => {
    if (!flip) return;
    const t = window.setTimeout(() => {
      setPos(flip.to);
      setFlip(null);
    }, TURN_MS);
    return () => window.clearTimeout(t);
  }, [flip]);

  // Keyboard: ← → turn the page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "SELECT" || el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (e.key === "ArrowRight") go(pos + 1);
      else if (e.key === "ArrowLeft") go(pos - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Swipe to turn (and ignore the click that follows a swipe).
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const onPointerDown = (e: ReactPointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      swiped.current = true;
      go(pos + (dx < 0 ? 1 : -1));
    }
  };
  const tap = (fn: () => void) => () => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    fn();
  };

  // What is open now (for the section picker, the counter and onPlace).
  const target = flip ? flip.to : pos;
  const visible = (spread ? [slots[2 * target], slots[2 * target + 1]] : [slots[target]]).filter((p): p is number => p != null);
  const firstVisible = visible[0] ?? 1;
  useEffect(() => {
    onPlace(firstVisible);
    // The pages a turn or two either way can reveal, ready before they're needed.
    preload(Array.from({ length: 10 }, (_, i) => firstVisible - 4 + i));
  }, [firstVisible, onPlace]);

  const onCover = visible.length === 1 && visible[0] === 1;
  const section = sectionForPage(Math.max(...visible));
  const pickerValue = onCover ? "__cover" : visible.includes(4) ? "__contents" : (section?.slug ?? "");
  const counter = onCover ? (spread ? "Open the menu" : "Tap to open") : `${visible.map(pad2).join(" – ")} / ${pad2(PDF_PAGE_COUNT)}`;
  const progress = count > 1 ? (target / (count - 1)) * 100 : 0;

  /* ── Pages ── */
  let content: ReactNode;
  if (spread) {
    const L = (p: number) => slots[2 * p] ?? null;
    const R = (p: number) => slots[2 * p + 1] ?? null;
    const dir = flip ? (flip.to > pos ? 1 : -1) : 0;
    const underL = dir === -1 ? L(target) : L(pos);
    const underR = dir === 1 ? R(target) : R(pos);
    const shift = !L(target) ? "-25%" : !R(target) ? "25%" : "0%";

    // Paper still to come on each side — drawn as a few stacked edges.
    const leftCount = slots.slice(0, 2 * target).filter(Boolean).length;
    const rightCount = slots.slice(2 * target + 2).filter(Boolean).length;

    content = (
      <div
        className={clsx(s.book, !L(target) && s.closedRight, !R(target) && s.closedLeft)}
        style={{ transform: `translateX(${shift})` }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {R(target) && <span className={s.ribbon} />}
        <div className={clsx(s.slot, s.slotLeft)} onClick={tap(() => go(pos - 1))}>
          {underL && <Edges side="left" count={leftCount} />}
          {underL && <PageView page={underL} side="left" shade={dir === -1 ? "reveal" : null} />}
          {underL && !flip && <span className={s.curl} />}
        </div>
        <div className={clsx(s.slot, s.slotRight)} onClick={tap(() => go(pos + 1))}>
          {underR && <Edges side="right" count={rightCount} />}
          {underR && <PageView page={underR} side="right" shade={dir === 1 ? "reveal" : null} />}
          {underR && !flip && underR !== PDF_PAGE_COUNT && <span className={s.curl} />}
        </div>
        {flip && dir === 1 && (
          <div className={clsx(s.leaf, s.leafNext)}>
            <div className={s.face}>{R(pos) && <PageView page={R(pos)!} side="right" shade="front" />}</div>
            <div className={clsx(s.face, s.faceBack)}>{L(target) && <PageView page={L(target)!} side="left" shade="back" />}</div>
          </div>
        )}
        {flip && dir === -1 && (
          <div className={clsx(s.leaf, s.leafPrev)}>
            <div className={s.face}>{L(pos) && <PageView page={L(pos)!} side="left" shade="front" />}</div>
            <div className={clsx(s.face, s.faceBack)}>{R(target) && <PageView page={R(target)!} side="right" shade="back" />}</div>
          </div>
        )}
      </div>
    );
  } else {
    const dir = flip ? (flip.to > pos ? 1 : -1) : 0;
    const under = dir === 1 ? slots[target]! : slots[pos]!;
    const leafPage = dir === 1 ? slots[pos]! : dir === -1 ? slots[target]! : null;
    content = (
      <div className={s.book} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <span className={s.ribbon} />
        <div
          className={s.slot}
          onClick={(e) => {
            if (swiped.current) {
              swiped.current = false;
              return;
            }
            const r = e.currentTarget.getBoundingClientRect();
            go(pos + (e.clientX - r.left < r.width * 0.35 ? -1 : 1));
          }}
        >
          <Edges side="right" count={slots.length - 1 - target} />
          <PageView page={under} side="right" shade={dir === 1 ? "reveal" : null} />
        </div>
        {leafPage && (
          <div className={clsx(s.leaf, dir === 1 ? s.leafNext : s.leafPrev)}>
            <div className={s.face}>
              <PageView page={leafPage} side="right" shade={dir === 1 ? "front" : null} />
            </div>
            <div className={clsx(s.face, s.faceBack)}>
              <BlankBack />
            </div>
          </div>
        )}
      </div>
    );
  }

  const prev = (
    <button type="button" className={clsx(s.arrow, s.arrowPrev)} onClick={() => go(pos - 1)} disabled={target === 0} aria-label="Previous page">
      <Arrow dir="left" />
    </button>
  );
  const next = (
    <button type="button" className={clsx(s.arrow, s.arrowNext)} onClick={() => go(pos + 1)} disabled={target === count - 1} aria-label="Next page">
      <Arrow dir="right" />
    </button>
  );
  const picker = (
    <label className={s.selectWrap}>
      <span className="sr-only">Go to a section of the menu</span>
      <select
        className={s.select}
        value={pickerValue}
        onChange={(e) => {
          const v = e.target.value;
          if (v === "__cover") go(0);
          else if (v === "__contents") goPage(4);
          else {
            const page = pageForSlug(v);
            if (page) goPage(page);
          }
          e.target.blur();
        }}
      >
        {!pickerValue && <option value="">Welcome</option>}
        <option value="__cover">Cover</option>
        <option value="__contents">Contents</option>
        {PDF_SECTIONS.map((sec) => (
          <option key={sec.slug} value={sec.slug}>
            {sec.name}
          </option>
        ))}
      </select>
      <span aria-hidden className={s.chev} />
    </label>
  );
  const progressBar = (
    <div className={s.progress} aria-hidden="true">
      <div className={s.progressFill} style={{ width: `${progress}%` }} />
    </div>
  );
  const counterEl = (
    <p className={clsx(onCover ? s.hint : s.counter)} aria-live="polite">
      {counter}
    </p>
  );

  return (
    <div className={clsx(spread ? s.spread : s.single)} style={{ display: "contents" }}>
      <div className={s.bookArea}>
        <div aria-hidden="true">{content}</div>
        {spread && prev}
        {spread && next}
      </div>

      {spread ? (
        <div className={s.bar}>
          {picker}
          {progressBar}
          {counterEl}
        </div>
      ) : (
        <>
          <div className={s.bar}>
            {prev}
            {picker}
            {next}
          </div>
          <div className={s.subBar}>
            {progressBar}
            {counterEl}
          </div>
        </>
      )}
    </div>
  );
}

function Edges({ side, count }: { side: Side; count: number }) {
  const layers = Math.min(3, Math.ceil(count / 6));
  return (
    <>
      {Array.from({ length: layers }, (_, i) => {
        const n = layers - i; // draw the furthest first
        const dx = (side === "left" ? -1 : 1) * n * 2.5;
        return <div key={n} className={s.edge} style={{ transform: `translate(${dx}px, ${n * 1.5}px)`, filter: `brightness(${1 - n * 0.03})` }} />;
      })}
    </>
  );
}

function BlankBack() {
  return (
    <div className={clsx(s.page, s.sideLeft)}>
      <div className={s.paper}>
        <span className={clsx(s.shade, s.shadeBack)} />
      </div>
    </div>
  );
}

/** One printed page, as it is in the PDF. */
function PageView({ page, side, shade }: { page: number; side: Side; shade: Shade }) {
  return (
    <div className={clsx(s.page, side === "left" ? s.sideLeft : s.sideRight)}>
      <div className={s.paper}>
        {/* A plain img, keyed by page: one fixed URL per page that the preload above has already decoded, so it paints at once. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={page} src={pdfPageSrc(page)} alt="" decoding="sync" draggable={false} className={s.pdfImg} />
        {shade && <span className={clsx(s.shade, shade === "front" ? s.shadeFront : shade === "back" ? s.shadeBack : s.shadeReveal)} />}
      </div>
    </div>
  );
}

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      {dir === "left" ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}
    </svg>
  );
}

/* ─── Plain menu for screen readers and search engines ─────────────────── */

function PlainMenu({ categories }: { categories: CategoryDTO[] }) {
  const price = (d: DishDTO) =>
    d.options?.length
      ? d.options.map((o) => `${o.label} ₹${o.price != null ? amount(o.price) : o.priceNote}`).join(", ")
      : d.price != null
        ? `₹${amount(d.price)}`
        : (d.priceNote ?? "");
  return (
    <div className="sr-only">
      <p>{site.gstNote}</p>
      {categories.map((c) => (
        <section key={c.slug} id={c.slug}>
          <h2>{c.name}</h2>
          <ul>
            {c.dishes.map((d) => (
              <li key={d.id}>
                {d.name} — {price(d)}
                {d.description ? `. ${d.description}` : ""}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
