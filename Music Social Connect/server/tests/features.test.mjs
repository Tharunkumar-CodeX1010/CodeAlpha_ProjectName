import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer, jsonFetch } from "./helpers.js";

let ctx;

before(async () => {
  ctx = await startServer();

  const mk = async (name, username, email) => {
    const res = await jsonFetch(ctx.base + "/api/auth/register", {
      method: "POST",
      body: { name, username, email, password: "secret123" },
    });
    return await res.json();
  };

  ctx.maya = await mk("Maya Iyer", "maya", "maya@example.com");
  ctx.arjun = await mk("Arjun Mehta", "arjun", "arjun@example.com");
  ctx.priya = await mk("Priya Sharma", "priya", "priya@example.com");

  const { default: Music } = await import("../models/Music.js");
  await Music.create({
    title: "Midnight Drive",
    artist: "Kai Rivers",
    genre: "Lo-Fi",
    coverImage: "/covers/midnight-drive.svg",
    audioUrl: "/music/midnight-drive.wav",
    duration: 18,
  });
  await Music.create({
    title: "Neon Alley",
    artist: "Cassette Club",
    genre: "Synthwave",
    coverImage: "/covers/neon-alley.svg",
    audioUrl: "/music/neon-alley.wav",
    duration: 13,
  });
});

after(async () => {
  await ctx.close();
});

describe("Music library", () => {
  test("list all tracks", async () => {
    const res = await jsonFetch(ctx.base + "/api/music", { token: ctx.maya.token });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.length, 2);
    assert.ok(body.some((t) => t.title === "Midnight Drive"));
  });

  test("filter by genre", async () => {
    const res = await jsonFetch(ctx.base + "/api/music?genre=Lo-Fi", {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.equal(body.length, 1);
    assert.equal(body[0].genre, "Lo-Fi");
  });

  test("get single track", async () => {
    const { default: Music } = await import("../models/Music.js");
    const track = await Music.findOne({ title: "Neon Alley" });
    const res = await jsonFetch(ctx.base + `/api/music/${track._id}`, {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.artist, "Cassette Club");
  });

  test("audio file is served", async () => {
    const res = await fetch(ctx.base + "/music/midnight-drive.wav");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /audio/);
  });

  test("cover art is served", async () => {
    const res = await fetch(ctx.base + "/covers/midnight-drive.svg");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /image/);
  });
});

describe("Search", () => {
  test("search finds users by name and username", async () => {
    const res = await jsonFetch(ctx.base + "/api/search?q=priya", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.users.some((u) => u.username === "priya"));
  });

  test("search finds posts by content", async () => {
    await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.maya.token,
      body: { content: "The midnight drive playlist is unreal. #LoFi" },
    });
    const res = await jsonFetch(ctx.base + "/api/search?q=midnight", {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.ok(body.posts.length > 0);
  });

  test("search by hashtag", async () => {
    const res = await jsonFetch(ctx.base + "/api/search?q=%23LoFi", {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.ok(body.posts.some((p) => p.hashtags.includes("lofi")));
  });

  test("search by music artist", async () => {
    await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.maya.token,
      body: {
        content: "A song by Kai on repeat. #LoFi",
        music: {
          title: "Midnight Drive",
          artist: "Kai Rivers",
          audioUrl: "/music/midnight-drive.wav",
          coverImage: "/covers/midnight-drive.svg",
          duration: 18,
          genre: "Lo-Fi",
        },
      },
    });
    const res = await jsonFetch(ctx.base + "/api/search?q=Kai", {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.ok(body.posts.length > 0);
  });

  test("no results returns empty arrays", async () => {
    const res = await jsonFetch(
      ctx.base + "/api/search?q=zzzznothingzzz",
      { token: ctx.maya.token }
    );
    const body = await res.json();
    assert.equal(body.users.length, 0);
    assert.equal(body.posts.length, 0);
  });

  test("posts by hashtag endpoint", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts/hashtag/lofi", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.length > 0);
  });
});

describe("Saved posts", () => {
  let postId;

  before(async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.arjun.token,
      body: {
        content: "Save this for later. #NightVibes",
        music: {
          title: "Neon Alley",
          artist: "Cassette Club",
          audioUrl: "/music/neon-alley.wav",
          coverImage: "/covers/neon-alley.svg",
          duration: 13,
          genre: "Synthwave",
        },
      },
    });
    postId = (await res.json())._id;
  });

  test("save a post", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/save`, {
      method: "POST",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.isSaved, true);
  });

  test("duplicate save rejected", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/save`, {
      method: "POST",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 400);
  });

  test("saved posts list", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts/saved", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.length, 1);
    assert.equal(body[0].isSaved, true);
  });

  test("unsave a post", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/save`, {
      method: "DELETE",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.isSaved, false);
  });

  test("saved list is empty after unsave", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts/saved", {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.equal(body.length, 0);
  });
});

describe("Notifications", () => {
  before(async () => {
    await jsonFetch(ctx.base + `/api/users/${ctx.arjun._id}/follow`, {
      method: "POST",
      token: ctx.maya.token,
    });
    const post = await (
      await jsonFetch(ctx.base + "/api/posts", {
        method: "POST",
        token: ctx.arjun.token,
        body: { content: "Post to trigger notifications. #Indie" },
      })
    ).json();
    await jsonFetch(ctx.base + `/api/posts/${post._id}/like`, {
      method: "POST",
      token: ctx.maya.token,
    });
    await jsonFetch(ctx.base + `/api/posts/${post._id}/comments`, {
      method: "POST",
      token: ctx.maya.token,
      body: { content: "Nice one!" },
    });
  });

  test("unread count reflects notifications", async () => {
    const res = await jsonFetch(ctx.base + "/api/notifications/unread-count", {
      token: ctx.arjun.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.count >= 3);
  });

  test("mark notification as read", async () => {
    const list = await (
      await jsonFetch(ctx.base + "/api/notifications", { token: ctx.arjun.token })
    ).json();
    const n = list[0];
    const res = await jsonFetch(
      ctx.base + `/api/notifications/${n._id}/read`,
      { method: "PUT", token: ctx.arjun.token }
    );
    assert.equal(res.status, 200);
  });

  test("cannot mark another user's notification read", async () => {
    const list = await (
      await jsonFetch(ctx.base + "/api/notifications", { token: ctx.arjun.token })
    ).json();
    const n = list.find((x) => !x.read);
    if (!n) return;
    const res = await jsonFetch(
      ctx.base + `/api/notifications/${n._id}/read`,
      { method: "PUT", token: ctx.maya.token }
    );
    assert.equal(res.status, 403);
  });

  test("mark all read", async () => {
    const res = await jsonFetch(ctx.base + "/api/notifications/read-all", {
      method: "PUT",
      token: ctx.arjun.token,
    });
    assert.equal(res.status, 200);
    const count = await (
      await jsonFetch(ctx.base + "/api/notifications/unread-count", {
        token: ctx.arjun.token,
      })
    ).json();
    assert.equal(count.count, 0);
  });
});

describe("Polls", () => {
  let postId;

  before(async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.priya.token,
      body: {
        content: "Which genre is carrying you this month? #LoFi #Rock #HipHop #Jazz",
        poll: {
          question: "Which genre are you listening to most?",
          options: ["Lo-Fi", "Rock", "Hip-Hop", "Jazz"],
        },
      },
    });
    assert.equal(res.status, 201);
    postId = (await res.json())._id;
  });

  test("poll requires at least 2 options", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.priya.token,
      body: { content: "one option poll", poll: { question: "Q?", options: ["Only one"] } },
    });
    assert.equal(res.status, 400);
  });

  test("vote on a poll", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/vote`, {
      method: "POST",
      token: ctx.maya.token,
      body: { optionIndex: 0 },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.pollResult.totalVotes, 1);
    assert.equal(body.pollResult.votedOption, 0);
    assert.equal(body.pollResult.options[0].votes, 1);
  });

  test("duplicate vote rejected", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/vote`, {
      method: "POST",
      token: ctx.maya.token,
      body: { optionIndex: 1 },
    });
    assert.equal(res.status, 400);
  });

  test("invalid option rejected", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/vote`, {
      method: "POST",
      token: ctx.arjun.token,
      body: { optionIndex: 99 },
    });
    assert.equal(res.status, 400);
  });

  test("results are aggregated for voters", async () => {
    await jsonFetch(ctx.base + `/api/posts/${postId}/vote`, {
      method: "POST",
      token: ctx.arjun.token,
      body: { optionIndex: 2 },
    });
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}`, {
      token: ctx.priya.token,
    });
    const body = await res.json();
    assert.equal(body.pollResult.totalVotes, 2);
    assert.equal(body.pollResult.options[2].votes, 1);
  });
});

describe("Feed modes", () => {
  test("discover feed returns music posts", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts/discover", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    for (const p of body) {
      assert.ok(p.music, "discover feed should only contain music posts");
    }
  });
});

describe("Search & discovery", () => {
  test("music search matches title", async () => {
    const res = await jsonFetch(ctx.base + "/api/music/search?q=midnight", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.some((t) => t.title === "Midnight Drive"));
  });

  test("music search matches genre", async () => {
    const res = await jsonFetch(ctx.base + "/api/music/search?q=synthwave", {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.ok(body.some((t) => t.genre === "Synthwave"));
  });

  test("popular users sorted by followers", async () => {
    await jsonFetch(ctx.base + `/api/users/${ctx.maya._id}/follow`, {
      method: "POST",
      token: ctx.arjun.token,
    });
    await jsonFetch(ctx.base + `/api/users/${ctx.maya._id}/follow`, {
      method: "POST",
      token: ctx.priya.token,
    });
    const res = await jsonFetch(ctx.base + "/api/users/popular", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.length >= 3);
    assert.equal(body[0]._id, ctx.maya._id);
    assert.equal(body[0].followersCount, 2);
  });

  test("post search by hashtag", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts/search?q=%23LoFi", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.length > 0);
  });
});
