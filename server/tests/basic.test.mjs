import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer, jsonFetch } from "./helpers.js";

let base;
let close;

before(async () => {
  const server = await startServer();
  base = server.base;
  close = server.close;
});

after(async () => {
  await close();
});

describe("Basic API behavior (no database needed)", () => {
  test("GET / returns running message", async () => {
    const res = await fetch(base + "/");
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.message, "TaskFlow API is running");
  });

  test("unknown route returns 404 JSON", async () => {
    const res = await fetch(base + "/api/does-not-exist");
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.ok(body.message);
  });

  test("register rejects empty body", async () => {
    const res = await jsonFetch(base + "/api/auth/register", {
      method: "POST",
      body: {},
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /required/i);
  });

  test("register rejects invalid email format", async () => {
    const res = await jsonFetch(base + "/api/auth/register", {
      method: "POST",
      body: { name: "Tharun", email: "not-an-email", password: "secret123" },
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /valid email/i);
  });

  test("register rejects short password", async () => {
    const res = await jsonFetch(base + "/api/auth/register", {
      method: "POST",
      body: { name: "Tharun", email: "a@b.com", password: "123" },
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /6 characters/i);
  });

  test("login rejects empty body", async () => {
    const res = await jsonFetch(base + "/api/auth/login", {
      method: "POST",
      body: {},
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /required/i);
  });

  test("protected routes return 401 without token", async () => {
    const routes = [
      ["GET", "/api/auth/me"],
      ["GET", "/api/projects"],
      ["POST", "/api/projects"],
      ["GET", "/api/projects/abc123"],
      ["GET", "/api/dashboard"],
      ["GET", "/api/tasks/assigned/me"],
      ["POST", "/api/projects/abc123/tasks"],
    ];
    for (const [method, url] of routes) {
      const res = await fetch(base + url, { method });
      assert.equal(res.status, 401, `${method} ${url} should return 401`);
    }
  });

  test("invalid token returns 401", async () => {
    const res = await jsonFetch(base + "/api/auth/me", {
      token: "not-a-real-token",
    });
    assert.equal(res.status, 401);
  });
});
