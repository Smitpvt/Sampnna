/**
 * Security regression tests for audit findings H-01, H-02, H-03, M-05, plus the
 * API header / CORS hardening. Run: npm test --workspace=server
 * No database is used (see helpers.ts).
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import express from "express";
import { PROXY_SECRET, json, resetStore, startApp, store, testEnv, validReservation } from "./helpers";
import { EnvError, loadEnv } from "../src/config/env";
import { asyncHandler } from "../src/lib/async-handler";
import { TRUSTED_SERVER_KEY, resolveClientIp } from "../src/lib/client-ip";
import { errorHandler } from "../src/middleware/error.middleware";

// Any unhandled rejection during the suite is exactly the H-01 bug: fail loudly.
const unhandled: unknown[] = [];
process.on("unhandledRejection", (reason) => unhandled.push(reason));

let ipCounter = 0;
/** Headers the Next.js proxy sends: valid secret + a fresh visitor IP per call. */
const viaProxy = (ip = `198.51.100.${++ipCounter}`) => ({ "x-sampann-proxy-secret": PROXY_SECRET, "x-sampann-client-ip": ip });

describe("H-01: async handler errors never crash the process", () => {
  let app: Awaited<ReturnType<typeof startApp>>;
  before(async () => (app = await startApp(testEnv())));
  after(() => app.close());

  for (const query of ["category=food&category=drinks", "category[x]=1", "category[]=food"]) {
    test(`GET /api/gallery?${query} → 400, server keeps serving`, async () => {
      const res = await fetch(`${app.base}/api/gallery?${query}`, { signal: AbortSignal.timeout(3000) });
      assert.equal(res.status, 400);
      const body = await res.json();
      assert.equal(body.error.code, "invalid_category");
      const health = await fetch(`${app.base}/health`);
      assert.equal(health.status, 200);
    });
  }

  test("valid and empty gallery categories still work", async () => {
    for (const q of ["", "?category=food", "?category=AMBIENCE"]) {
      const res = await fetch(`${app.base}/api/gallery${q}`);
      assert.equal(res.status, 200, q);
    }
    const bad = await fetch(`${app.base}/api/gallery?category=nope`);
    assert.equal(bad.status, 400);
  });

  test("asyncHandler turns a rejected handler into a 500 JSON response", async () => {
    const mini = express();
    mini.get("/boom", asyncHandler(async () => {
      throw new Error("boom");
    }));
    mini.get("/sync-boom", asyncHandler(() => {
      throw new Error("sync boom");
    }));
    mini.use(errorHandler);
    const server = mini.listen(0, "127.0.0.1");
    await new Promise((r) => server.once("listening", r));
    const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
    try {
      for (const p of ["/boom", "/sync-boom"]) {
        const res = await fetch(base + p, { signal: AbortSignal.timeout(3000) });
        assert.equal(res.status, 500);
        assert.deepEqual(await res.json(), { ok: false, error: { code: "internal_error", message: "An unexpected server error occurred." } });
        assert.equal(res.headers.get("cache-control"), "no-store");
      }
    } finally {
      server.closeAllConnections();
      server.close();
    }
  });

  test("no unhandled promise rejections occurred", () => {
    assert.deepEqual(unhandled, []);
  });
});

describe("H-02: X-Forwarded-For can't bypass rate limits", () => {
  let app: Awaited<ReturnType<typeof startApp>>;
  before(async () => (app = await startApp(testEnv())));
  after(() => app.close());

  // Honeypot-filled posts stop before any database access, after the burst limiter (6/min).
  const bot = { website: "i-am-a-bot" };

  test("rotating X-Forwarded-For / X-Real-IP without the proxy secret shares one bucket", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 10; i++) {
      const res = await fetch(`${app.base}/api/contact`, json(bot, { "x-forwarded-for": `203.0.113.${i}`, "x-real-ip": `203.0.113.${i}` }));
      statuses.push(res.status);
    }
    assert.equal(statuses.filter((s) => s === 429).length, 4, statuses.join(","));
  });

  test("a wrong proxy secret means the client-IP header is ignored", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 10; i++) {
      const res = await fetch(`${app.base}/api/reservations`, json(bot, { "x-sampann-proxy-secret": "wrong-secret-wrong-secret-wrong-secret", "x-sampann-client-ip": `192.0.2.${i}` }));
      statuses.push(res.status);
    }
    assert.equal(statuses.filter((s) => s === 429).length, 4, statuses.join(","));
  });

  test("with the proxy secret, each visitor IP gets its own bucket", async () => {
    for (let i = 0; i < 10; i++) {
      const res = await fetch(`${app.base}/api/contact`, json(bot, viaProxy()));
      assert.equal(res.status, 202);
    }
    // ...and one visitor is still limited.
    const ip = "198.51.100.250";
    const statuses: number[] = [];
    for (let i = 0; i < 8; i++) statuses.push((await fetch(`${app.base}/api/contact`, json(bot, viaProxy(ip)))).status);
    assert.equal(statuses.filter((s) => s === 429).length, 2, statuses.join(","));
  });

  test("resolveClientIp only honours a valid IP with a valid secret", () => {
    const req = (headers: Record<string, string>) =>
      ({ headers, socket: { remoteAddress: "10.0.0.1" } }) as unknown as Parameters<typeof resolveClientIp>[0];
    assert.deepEqual(resolveClientIp(req({ "x-forwarded-for": "1.2.3.4" }), PROXY_SECRET), { ip: "10.0.0.1", trusted: false });
    assert.deepEqual(resolveClientIp(req({ "x-sampann-proxy-secret": PROXY_SECRET, "x-sampann-client-ip": "1.2.3.4" }), PROXY_SECRET), { ip: "1.2.3.4", trusted: true });
    assert.deepEqual(resolveClientIp(req({ "x-sampann-proxy-secret": PROXY_SECRET, "x-sampann-client-ip": "not-an-ip" }), PROXY_SECRET), { ip: TRUSTED_SERVER_KEY, trusted: true });
    assert.deepEqual(resolveClientIp(req({ "x-sampann-proxy-secret": PROXY_SECRET, "x-sampann-client-ip": "1.2.3.4" }), null), { ip: "10.0.0.1", trusted: false });
  });
});

describe("H-02: production rejects direct API access", () => {
  let app: Awaited<ReturnType<typeof startApp>>;
  before(async () => (app = await startApp(testEnv({ isProduction: true, requireProxy: true }))));
  after(() => app.close());

  test("/api without the secret → 403; with it → served; health checks stay open", async () => {
    assert.equal((await fetch(`${app.base}/api/menu`)).status, 403);
    assert.equal((await fetch(`${app.base}/api/menu`, { headers: { "x-sampann-proxy-secret": "nope" } })).status, 403);
    assert.equal((await fetch(`${app.base}/api/contact`, json({ website: "x" }))).status, 403);
    assert.equal((await fetch(`${app.base}/api/menu`, { headers: viaProxy() })).status, 200);
    assert.equal((await fetch(`${app.base}/health`)).status, 200);
    assert.equal((await fetch(`${app.base}/api/health`)).status, 200);
  });

  test("production sends HSTS", async () => {
    const res = await fetch(`${app.base}/health`);
    assert.equal(res.headers.get("strict-transport-security"), "max-age=31536000");
  });
});

describe("H-03: production secrets are required at startup", () => {
  const good = {
    NODE_ENV: "production",
    RATE_LIMIT_SALT: "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6",
    PROXY_SHARED_SECRET: "f".repeat(8) + "0123456789abcdef0123456789abcdef",
    DATABASE_URL: "postgresql://u:p@127.0.0.1:1/db",
  };

  const problemsOf = (env: NodeJS.ProcessEnv) => {
    try {
      loadEnv(env);
      return [];
    } catch (err) {
      assert.ok(err instanceof EnvError);
      return err.problems;
    }
  };

  test("a complete production env loads", () => {
    const env = loadEnv(good);
    assert.equal(env.isProduction, true);
    assert.equal(env.requireProxy, true);
  });

  test("missing, short or example RATE_LIMIT_SALT is rejected", () => {
    for (const salt of [undefined, "", "   ", "sampann", "SAMPANN", "short-salt"]) {
      const problems = problemsOf({ ...good, RATE_LIMIT_SALT: salt });
      assert.ok(problems.some((p) => p.includes("RATE_LIMIT_SALT")), `salt=${String(salt)}`);
    }
  });

  test("RENDER=true counts as production even without NODE_ENV", () => {
    const problems = problemsOf({ RENDER: "true" });
    assert.ok(problems.some((p) => p.includes("RATE_LIMIT_SALT")));
    assert.ok(problems.some((p) => p.includes("PROXY_SHARED_SECRET")));
  });

  test("missing or short PROXY_SHARED_SECRET is rejected", () => {
    assert.ok(problemsOf({ ...good, PROXY_SHARED_SECRET: undefined }).some((p) => p.includes("PROXY_SHARED_SECRET")));
    assert.ok(problemsOf({ ...good, PROXY_SHARED_SECRET: "too-short" }).some((p) => p.includes("PROXY_SHARED_SECRET")));
  });

  test("errors never echo secret values", () => {
    const problems = problemsOf({ ...good, RATE_LIMIT_SALT: "leak-me", PROXY_SHARED_SECRET: "leak-me-too" });
    assert.ok(problems.length >= 2);
    assert.ok(!problems.join(" ").includes("leak-me"));
  });

  test("development needs no secrets", () => {
    assert.doesNotThrow(() => loadEnv({ NODE_ENV: "development" }));
  });

  test("server process exits with code 1 before listening when the salt is missing", () => {
    const tsxCli = require.resolve("tsx/cli");
    const serverEntry = path.resolve(__dirname, "../src/server.ts");
    // cwd = temp dir, so dotenv finds no .env file; no database is contacted.
    const result = spawnSync(process.execPath, [tsxCli, serverEntry], {
      cwd: tmpdir(),
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, NODE_ENV: "production", PORT: "0", DATABASE_URL: good.DATABASE_URL, PROXY_SHARED_SECRET: good.PROXY_SHARED_SECRET },
      encoding: "utf8",
      timeout: 60_000,
    });
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, /RATE_LIMIT_SALT is required in production/);
    assert.doesNotMatch(result.stdout, /listening/);
  });

  test("a request-time salt failure returns 500 instead of crashing", async () => {
    const saved = { NODE_ENV: process.env.NODE_ENV, RATE_LIMIT_SALT: process.env.RATE_LIMIT_SALT };
    process.env.NODE_ENV = "production";
    delete process.env.RATE_LIMIT_SALT;
    const app = await startApp(testEnv());
    try {
      const res = await fetch(`${app.base}/api/contact`, { ...json({ website: "x" }, viaProxy()), signal: AbortSignal.timeout(3000) });
      assert.equal(res.status, 500);
      assert.equal((await fetch(`${app.base}/health`)).status, 200);
    } finally {
      await app.close();
      process.env.NODE_ENV = saved.NODE_ENV;
      if (saved.RATE_LIMIT_SALT !== undefined) process.env.RATE_LIMIT_SALT = saved.RATE_LIMIT_SALT;
    }
  });
});

describe("M-05: duplicate reservations reveal nothing", () => {
  let app: Awaited<ReturnType<typeof startApp>>;
  before(async () => {
    resetStore();
    app = await startApp(testEnv());
  });
  after(() => app.close());

  test("new and duplicate requests get the same response shape and status", async () => {
    const first = await fetch(`${app.base}/api/reservations`, json(validReservation(), viaProxy()));
    assert.equal(first.status, 201);
    const firstBody = await first.json();
    assert.equal(store.reservations.length, 1);
    const existing = store.reservations[0];
    assert.equal(firstBody.data.id, existing.id);
    assert.deepEqual(Object.keys(firstBody.data).sort(), ["id", "status"]);

    // Staff confirm the booking; a stranger then submits the same email/date/time.
    existing.status = "CONFIRMED";
    const dup = await fetch(`${app.base}/api/reservations`, json(validReservation({ guestName: "Someone Else", phone: "+91 91234 56789" }), viaProxy()));
    assert.equal(dup.status, 201);
    const dupBody = await dup.json();
    assert.deepEqual(Object.keys(dupBody.data).sort(), ["id", "status"]);
    assert.equal(dupBody.data.status, "PENDING");
    assert.notEqual(dupBody.data.id, existing.id);
    assert.match(dupBody.data.id, /^c[0-9a-z]{24}$/);
    assert.equal(store.reservations.length, 1, "no duplicate row created");
  });

  test("validation still rejects bad input (422) without touching storage", async () => {
    const res = await fetch(`${app.base}/api/reservations`, json(validReservation({ email: "not-an-email" }), viaProxy()));
    assert.equal(res.status, 422);
    assert.equal(store.reservations.length, 1);
  });
});

describe("API headers and CORS", () => {
  let app: Awaited<ReturnType<typeof startApp>>;
  before(async () => (app = await startApp(testEnv())));
  after(() => app.close());

  test("security headers present, X-Powered-By absent, no HSTS outside production", async () => {
    const res = await fetch(`${app.base}/api/menu`);
    assert.equal(res.headers.get("x-powered-by"), null);
    assert.match(res.headers.get("content-security-policy") ?? "", /default-src 'none'/);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("strict-transport-security"), null);
  });

  test("foreign origins get no CORS grant; allowed origin gets one without credentials", async () => {
    const preflight = (origin: string) =>
      fetch(`${app.base}/api/contact`, { method: "OPTIONS", headers: { origin, "access-control-request-method": "POST", "access-control-request-headers": "content-type" } });
    const evil = await preflight("https://evil.example");
    assert.equal(evil.headers.get("access-control-allow-origin"), null);
    const ok = await preflight("http://localhost:3000");
    assert.equal(ok.headers.get("access-control-allow-origin"), "http://localhost:3000");
    assert.equal(ok.headers.get("access-control-allow-credentials"), null);
    assert.equal(ok.headers.get("access-control-allow-methods"), "GET,POST");
  });

  test("other methods on form routes are still 405", async () => {
    const res = await fetch(`${app.base}/api/reservations`, { method: "GET" });
    assert.equal(res.status, 405);
    assert.equal(res.headers.get("allow"), "POST");
  });
});
