import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer, jsonFetch } from "./helpers.js";

let ctx;

before(async () => {
  ctx = await startServer();
});

after(async () => {
  await ctx.close();
});

describe("Auth API", () => {
  test("GET / returns running message", async () => {
    const res = await fetch(ctx.base + "/");
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.message, "Connectly API is running");
  });

  test("register a valid user", async () => {
    const res = await jsonFetch(ctx.base + "/api/auth/register", {
      method: "POST",
      body: {
        name: "Maya Iyer",
        username: "maya",
        email: "maya@example.com",
        password: "secret123",
      },
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.ok(body.token);
    assert.equal(body.username, "maya");
  });

  test("duplicate email rejected", async () => {
    const res = await jsonFetch(ctx.base + "/api/auth/register", {
      method: "POST",
      body: {
        name: "Another",
        username: "another",
        email: "maya@example.com",
        password: "secret123",
      },
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /email/i);
  });

  test("duplicate username rejected", async () => {
    const res = await jsonFetch(ctx.base + "/api/auth/register", {
      method: "POST",
      body: {
        name: "Another",
        username: "maya",
        email: "other@example.com",
        password: "secret123",
      },
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /username/i);
  });

  test("invalid email rejected", async () => {
    const res = await jsonFetch(ctx.base + "/api/auth/register", {
      method: "POST",
      body: {
        name: "Test",
        username: "testuser",
        email: "not-an-email",
        password: "secret123",
      },
    });
    assert.equal(res.status, 400);
  });

  test("short password rejected", async () => {
    const res = await jsonFetch(ctx.base + "/api/auth/register", {
      method: "POST",
      body: {
        name: "Test",
        username: "testuser2",
        email: "t@example.com",
        password: "123",
      },
    });
    assert.equal(res.status, 400);
  });

  test("password is hashed in database", async () => {
    const { default: User } = await import("../models/User.js");
    const user = await User.findOne({ username: "maya" });
    assert.notEqual(user.password, "secret123");
    assert.match(user.password, /^\$2[ayb]\$/);
  });

  test("login with wrong password rejected", async () => {
    const res = await jsonFetch(ctx.base + "/api/auth/login", {
      method: "POST",
      body: { email: "maya@example.com", password: "wrongpass" },
    });
    assert.equal(res.status, 401);
  });

  test("login with correct credentials", async () => {
    const res = await jsonFetch(ctx.base + "/api/auth/login", {
      method: "POST",
      body: { email: "maya@example.com", password: "secret123" },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.token);
    ctx.maya = body;
  });

  test("GET /api/auth/me returns current user", async () => {
    const res = await jsonFetch(ctx.base + "/api/auth/me", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.email, "maya@example.com");
  });

  test("protected routes return 401 without token", async () => {
    const routes = [
      ["GET", "/api/auth/me"],
      ["GET", "/api/posts"],
      ["GET", "/api/users/maya"],
      ["GET", "/api/music"],
      ["GET", "/api/notifications"],
      ["GET", "/api/search?q=test"],
    ];
    for (const [method, url] of routes) {
      const res = await fetch(ctx.base + url, { method });
      assert.equal(res.status, 401, `${method} ${url}`);
    }
  });

  test("invalid token returns 401", async () => {
    const res = await jsonFetch(ctx.base + "/api/auth/me", {
      token: "garbage-token",
    });
    assert.equal(res.status, 401);
  });
});
