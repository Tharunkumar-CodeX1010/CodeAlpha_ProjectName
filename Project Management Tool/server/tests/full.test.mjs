import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { startServer, jsonFetch } from "./helpers.js";

let base;
let close;
let dbOk = false;
let userA;
let userB;
let projectId;
let taskId;

const reg = (name, email, password) =>
  jsonFetch(base + "/api/auth/register", {
    method: "POST",
    body: { name, email, password },
  });

const login = (email, password) =>
  jsonFetch(base + "/api/auth/login", {
    method: "POST",
    body: { email, password },
  });

before(async () => {
  if (!process.env.MONGO_URI) return;

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 4000,
    });
    dbOk = true;
  } catch {
    dbOk = false;
    return;
  }

  await mongoose.connection.dropDatabase();
  const server = await startServer();
  base = server.base;
  close = server.close;
});

after(async () => {
  if (close) await close();
  await mongoose.disconnect();
});

describe("Full user journey (requires MongoDB)", () => {
  test("register a valid user", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await reg("Tharun Kumar", "tharun@example.com", "secret123");
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.ok(body.token);
    assert.equal(body.email, "tharun@example.com");
    userA = body;
  });

  test("reject duplicate email", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await reg("Another", "tharun@example.com", "secret123");
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /already exists/i);
  });

  test("login with wrong password", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await login("tharun@example.com", "wrongpass");
    assert.equal(res.status, 401);
  });

  test("login with unknown user", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await login("nobody@example.com", "secret123");
    assert.equal(res.status, 401);
  });

  test("login with correct credentials", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await login("tharun@example.com", "secret123");
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.token);
  });

  test("register a second user", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await reg("Priya Sharma", "priya@example.com", "secret123");
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.ok(body.token);
    userB = body;
  });

  test("GET /api/auth/me returns current user", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + "/api/auth/me", { token: userA.token });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.email, "tharun@example.com");
  });

  test("create a project", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + "/api/projects", {
      method: "POST",
      token: userA.token,
      body: { name: "Website Redesign", description: "New marketing site" },
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.name, "Website Redesign");
    assert.equal(body.owner._id, userA._id);
    projectId = body._id;
  });

  test("create project rejects missing name", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + "/api/projects", {
      method: "POST",
      token: userA.token,
      body: { description: "no name" },
    });
    assert.equal(res.status, 400);
  });

  test("list projects", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + "/api/projects", {
      token: userA.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.length, 1);
    assert.equal(body[0].name, "Website Redesign");
  });

  test("non-member cannot view project", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/projects/${projectId}`, {
      token: userB.token,
    });
    assert.equal(res.status, 403);
  });

  test("non-member cannot delete project", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/projects/${projectId}`, {
      method: "DELETE",
      token: userB.token,
    });
    assert.equal(res.status, 403);
  });

  test("non-member cannot create task", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(
      base + `/api/projects/${projectId}/tasks`,
      { method: "POST", token: userB.token, body: { title: "No access" } }
    );
    assert.equal(res.status, 403);
  });

  test("owner can add a member", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/projects/${projectId}/members`, {
      method: "PUT",
      token: userA.token,
      body: { userId: userB._id },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.some((m) => m._id === userB._id));
  });

  test("non-owner cannot add members", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/projects/${projectId}/members`, {
      method: "PUT",
      token: userB.token,
      body: { userId: userA._id },
    });
    assert.equal(res.status, 403);
  });

  test("duplicate member rejected", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/projects/${projectId}/members`, {
      method: "PUT",
      token: userA.token,
      body: { userId: userB._id },
    });
    assert.equal(res.status, 400);
  });

  test("create a task", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(
      base + `/api/projects/${projectId}/tasks`,
      {
        method: "POST",
        token: userA.token,
        body: {
          title: "Design landing page",
          description: "Homepage hero and layout",
          priority: "high",
          assignedTo: userB._id,
          dueDate: "2026-12-31",
        },
      }
    );
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.status, "todo");
    assert.equal(body.priority, "high");
    assert.equal(body.assignedTo._id, userB._id);
    taskId = body._id;
  });

  test("non-member cannot update task", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/tasks/${taskId}`, {
      method: "PUT",
      token: userB.token,
      body: { status: "done" },
    });
    assert.equal(res.status, 403);
  });

  test("non-member cannot add comment", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/tasks/${taskId}/comments`, {
      method: "POST",
      token: userB.token,
      body: { text: "sneaky comment" },
    });
    assert.equal(res.status, 403);
  });

  test("create task rejects missing title", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(
      base + `/api/projects/${projectId}/tasks`,
      { method: "POST", token: userA.token, body: { priority: "low" } }
    );
    assert.equal(res.status, 400);
  });

  test("member can create task", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(
      base + `/api/projects/${projectId}/tasks`,
      { method: "POST", token: userB.token, body: { title: "B task" } }
    );
    assert.equal(res.status, 201);
  });

  test("get tasks for project", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(
      base + `/api/projects/${projectId}/tasks`,
      { token: userA.token }
    );
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.length, 2);
  });

  test("change task status", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/tasks/${taskId}`, {
      method: "PUT",
      token: userA.token,
      body: { status: "in_progress" },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "in_progress");
  });

  test("edit task title and priority", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/tasks/${taskId}`, {
      method: "PUT",
      token: userA.token,
      body: { title: "Design landing page v2", priority: "low" },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.title, "Design landing page v2");
    assert.equal(body.priority, "low");
  });

  test("assigned user sees task in my-tasks", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + "/api/tasks/assigned/me", {
      token: userB.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.length, 1);
    assert.equal(body[0].title, "Design landing page v2");
  });

  test("add a comment", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/tasks/${taskId}/comments`, {
      method: "POST",
      token: userA.token,
      body: { text: "Great progress on this task." },
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.user.email, "tharun@example.com");
  });

  test("add comment rejects empty text", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/tasks/${taskId}/comments`, {
      method: "POST",
      token: userA.token,
      body: { text: "   " },
    });
    assert.equal(res.status, 400);
  });

  test("list comments", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/tasks/${taskId}/comments`, {
      token: userA.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.length, 1);
    assert.equal(body[0].text, "Great progress on this task.");
  });

  test("user cannot delete another user's comment", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const list = await (
      await jsonFetch(base + `/api/tasks/${taskId}/comments`, {
        token: userA.token,
      })
    ).json();
    const commentId = list[0]._id;
    const res = await jsonFetch(base + `/api/comments/${commentId}`, {
      method: "DELETE",
      token: userB.token,
    });
    assert.equal(res.status, 403);
  });

  test("user can delete own comment", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const list = await (
      await jsonFetch(base + `/api/tasks/${taskId}/comments`, {
        token: userA.token,
      })
    ).json();
    const commentId = list[0]._id;
    const res = await jsonFetch(base + `/api/comments/${commentId}`, {
      method: "DELETE",
      token: userA.token,
    });
    assert.equal(res.status, 200);
  });

  test("owner can remove a member", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(
      base + `/api/projects/${projectId}/members/${userB._id}`,
      { method: "DELETE", token: userA.token }
    );
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(!body.some((m) => m._id === userB._id));
  });

  test("dashboard returns stats", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + "/api/dashboard", {
      token: userA.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.totalProjects, 1);
    assert.equal(body.totalTasks, 2);
    assert.equal(body.inProgress, 1);
    assert.equal(body.done, 0);
    assert.equal(body.recentProjects.length, 1);
    assert.equal(body.recentTasks.length, 2);
  });

  test("delete task", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/tasks/${taskId}`, {
      method: "DELETE",
      token: userA.token,
    });
    assert.equal(res.status, 200);
  });

  test("delete project", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(base + `/api/projects/${projectId}`, {
      method: "DELETE",
      token: userA.token,
    });
    assert.equal(res.status, 200);
  });

  test("delete project cleans up tasks", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const res = await jsonFetch(
      base + `/api/projects/${projectId}/tasks`,
      { token: userA.token }
    );
    assert.equal(res.status, 404);
  });

  test("project owner can delete project", async (t) => {
    if (!dbOk) return t.skip("MongoDB not available");
    const create = await jsonFetch(base + "/api/projects", {
      method: "POST",
      token: userA.token,
      body: { name: "Temp Project" },
    });
    const tempProject = (await create.json())._id;
    const res = await jsonFetch(base + `/api/projects/${tempProject}`, {
      method: "DELETE",
      token: userA.token,
    });
    assert.equal(res.status, 200);
  });
});
