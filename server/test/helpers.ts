/**
 * Test harness: an in-memory fake Prisma client is installed on globalThis.prisma
 * (which src/lib/db.ts reuses), so no test ever opens a database connection or
 * reads/writes PostgreSQL records. DATABASE_URL points at a closed local port as
 * a second safety net.
 */
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import type { ServerEnv } from "../src/config/env";

process.env.DATABASE_URL = "postgresql://test:test@127.0.0.1:1/test";
process.env.DIRECT_URL = "postgresql://test:test@127.0.0.1:1/test";

export type FakeReservation = { id: string; email: string; date: Date; time: string; status: string; ipHash: string | null; createdAt: Date };

export const store = {
  reservations: [] as FakeReservation[],
  enquiries: [] as { id: string; ipHash: string | null; createdAt: Date }[],
  galleryCalls: 0,
};

let seq = 0;
const newId = () => `ctest${String(++seq).padStart(20, "0")}`;

type Where = Record<string, unknown>;

export const fakeDb = {
  reservation: {
    async findFirst({ where }: { where: Where }) {
      const statuses = (where.status as { in: string[] }).in;
      const hit = store.reservations.find(
        (r) => r.email === where.email && r.date.getTime() === (where.date as Date).getTime() && r.time === where.time && statuses.includes(r.status),
      );
      return hit ? { id: hit.id, status: hit.status } : null;
    },
    async create({ data }: { data: Omit<FakeReservation, "id" | "createdAt"> }) {
      const row = { ...data, id: newId(), createdAt: new Date() } as FakeReservation;
      store.reservations.push(row);
      return { id: row.id, status: row.status };
    },
    async count({ where }: { where: Where }) {
      return store.reservations.filter((r) => r.ipHash === where.ipHash).length;
    },
  },
  contactEnquiry: {
    async create({ data }: { data: { ipHash: string } }) {
      const row = { id: newId(), ipHash: data.ipHash, createdAt: new Date() };
      store.enquiries.push(row);
      return { id: row.id, status: "NEW" };
    },
    async count({ where }: { where: Where }) {
      return store.enquiries.filter((r) => r.ipHash === where.ipHash).length;
    },
  },
  galleryImage: {
    async findMany() {
      store.galleryCalls++;
      return [];
    },
  },
  menuCategory: {
    async findMany() {
      return [];
    },
    async findFirst() {
      return null;
    },
  },
  dish: {
    async findMany() {
      return [];
    },
  },
  testimonial: {
    async findMany() {
      return [];
    },
  },
};

(globalThis as unknown as { prisma: unknown }).prisma = fakeDb;

export function resetStore() {
  store.reservations.length = 0;
  store.enquiries.length = 0;
  store.galleryCalls = 0;
}

export const PROXY_SECRET = "test-proxy-secret-0123456789abcdef0123456789";

export function testEnv(overrides: Partial<ServerEnv> = {}): ServerEnv {
  return {
    isProduction: false,
    port: 0,
    corsOrigins: ["http://localhost:3000"],
    proxySecret: PROXY_SECRET,
    requireProxy: false,
    ...overrides,
  };
}

export async function startApp(env: ServerEnv): Promise<{ base: string; close: () => Promise<void> }> {
  const { createApp } = await import("../src/app");
  const server: Server = createApp(env).listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", () => resolve()));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return {
    base,
    close: () =>
      new Promise<void>((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}

/** A valid reservation for a date/time safely in the future (IST). */
export function validReservation(overrides: Record<string, unknown> = {}) {
  const d = new Date(Date.now() + 7 * 86_400_000 + 330 * 60_000);
  return {
    guestName: "Test Guest",
    email: "guest@example.com",
    phone: "+91 98765 43210",
    date: d.toISOString().slice(0, 10),
    time: "19:00",
    guestCount: 2,
    specialRequests: "",
    website: "",
    startedAt: Date.now() - 60_000,
    ...overrides,
  };
}

export function json(body: unknown, headers: Record<string, string> = {}): RequestInit {
  return { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) };
}
