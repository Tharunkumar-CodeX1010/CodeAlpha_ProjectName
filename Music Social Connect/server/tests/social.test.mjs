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
});

after(async () => {
  await ctx.close();
});

describe("Profiles", () => {
  test("view own profile", async () => {
    const res = await jsonFetch(ctx.base + "/api/users/maya", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.user.username, "maya");
    assert.equal(body.stats.posts, 0);
    assert.equal(body.isOwn, true);
  });

  test("view another profile", async () => {
    const res = await jsonFetch(ctx.base + "/api/users/arjun", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.isOwn, false);
    assert.equal(body.isFollowing, false);
  });

  test("unknown profile returns 404", async () => {
    const res = await jsonFetch(ctx.base + "/api/users/nobody", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 404);
  });

  test("edit profile bio and interests", async () => {
    const res = await jsonFetch(ctx.base + "/api/users/profile", {
      method: "PUT",
      token: ctx.maya.token,
      body: {
        bio: "Lo-fi by night.",
        musicInterests: ["Lo-Fi", "Indie"],
        currentlyListening: { title: "Midnight Drive", artist: "Kai Rivers" },
      },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.bio, "Lo-fi by night.");
    assert.deepEqual(body.musicInterests, ["Lo-Fi", "Indie"]);
    assert.equal(body.currentlyListening.title, "Midnight Drive");
  });

  test("cannot set empty name", async () => {
    const res = await jsonFetch(ctx.base + "/api/users/profile", {
      method: "PUT",
      token: ctx.maya.token,
      body: { name: "   " },
    });
    assert.equal(res.status, 400);
  });
});

describe("Follow system", () => {
  test("follow a user", async () => {
    const res = await jsonFetch(ctx.base + `/api/users/${ctx.arjun._id}/follow`, {
      method: "POST",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.following, true);
  });

  test("cannot follow yourself", async () => {
    const res = await jsonFetch(ctx.base + `/api/users/${ctx.maya._id}/follow`, {
      method: "POST",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 400);
  });

  test("duplicate follow rejected", async () => {
    const res = await jsonFetch(ctx.base + `/api/users/${ctx.arjun._id}/follow`, {
      method: "POST",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 400);
  });

  test("profile reflects follower count and isFollowing", async () => {
    const res = await jsonFetch(ctx.base + "/api/users/arjun", {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.equal(body.stats.followers, 1);
    assert.equal(body.isFollowing, true);
  });

  test("target receives a follow notification", async () => {
    const res = await jsonFetch(ctx.base + "/api/notifications", {
      token: ctx.arjun.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.some((n) => n.type === "follow"));
  });

  test("unfollow a user", async () => {
    const res = await jsonFetch(ctx.base + `/api/users/${ctx.arjun._id}/follow`, {
      method: "DELETE",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.following, false);
  });

  test("follower count decrements after unfollow", async () => {
    const res = await jsonFetch(ctx.base + "/api/users/arjun", {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.equal(body.stats.followers, 0);
  });
});

describe("Posts", () => {
  let postId;

  test("create a text post", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.maya.token,
      body: { content: "First music moment of the day. #LoFi #NightVibes" },
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.author.username, "maya");
    assert.deepEqual(body.hashtags, ["lofi", "nightvibes"]);
    postId = body._id;
  });

  test("create a music post", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.maya.token,
      body: {
        content: "This one's on repeat. #HipHop",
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
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.music.title, "Midnight Drive");
    assert.equal(body.music.artist, "Kai Rivers");
  });

  test("empty post rejected", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.maya.token,
      body: { content: "   " },
    });
    assert.equal(res.status, 400);
  });

  test("post longer than 1000 chars rejected", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.maya.token,
      body: { content: "a".repeat(1001) },
    });
    assert.equal(res.status, 400);
  });

  test("feed contains own posts", async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.length, 2);
  });

  test("home feed includes posts from followed users", async () => {
    await jsonFetch(ctx.base + `/api/users/${ctx.priya._id}/follow`, {
      method: "POST",
      token: ctx.maya.token,
    });
    await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.priya.token,
      body: { content: "Priya's moment. #Indie" },
    });
    const res = await jsonFetch(ctx.base + "/api/posts?mode=home", {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.ok(body.some((p) => p.author.username === "priya"));
  });

  test("get single post", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}`, {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body._id, postId);
  });

  test("delete someone else's post rejected", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}`, {
      method: "DELETE",
      token: ctx.arjun.token,
    });
    assert.equal(res.status, 403);
  });

  test("delete own post", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}`, {
      method: "DELETE",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
  });
});

describe("Likes", () => {
  let postId;

  before(async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.arjun.token,
      body: { content: "A post to like. #Rock" },
    });
    postId = (await res.json())._id;
  });

  test("like a post", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/like`, {
      method: "POST",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.isLiked, true);
    assert.equal(body.likesCount, 1);
  });

  test("duplicate like rejected", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/like`, {
      method: "POST",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 400);
  });

  test("post owner receives like notification", async () => {
    const res = await jsonFetch(ctx.base + "/api/notifications", {
      token: ctx.arjun.token,
    });
    const body = await res.json();
    assert.ok(body.some((n) => n.type === "like"));
  });

  test("post shows isLiked for liker", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}`, {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.equal(body.isLiked, true);
    assert.equal(body.likesCount, 1);
  });

  test("unlike a post", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/like`, {
      method: "DELETE",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.isLiked, false);
    assert.equal(body.likesCount, 0);
  });
});

describe("Comments", () => {
  let postId;
  let commentId;

  before(async () => {
    const res = await jsonFetch(ctx.base + "/api/posts", {
      method: "POST",
      token: ctx.priya.token,
      body: { content: "A post to comment on. #Jazz" },
    });
    postId = (await res.json())._id;
  });

  test("add a comment", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/comments`, {
      method: "POST",
      token: ctx.maya.token,
      body: { content: "This is such a vibe." },
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.author.username, "maya");
    assert.equal(body.content, "This is such a vibe.");
    commentId = body._id;
  });

  test("empty comment rejected", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/comments`, {
      method: "POST",
      token: ctx.maya.token,
      body: { content: "  " },
    });
    assert.equal(res.status, 400);
  });

  test("list comments", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}/comments`, {
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.length, 1);
  });

  test("post owner receives comment notification", async () => {
    const res = await jsonFetch(ctx.base + "/api/notifications", {
      token: ctx.priya.token,
    });
    const body = await res.json();
    assert.ok(body.some((n) => n.type === "comment"));
  });

  test("comment count appears on post", async () => {
    const res = await jsonFetch(ctx.base + `/api/posts/${postId}`, {
      token: ctx.maya.token,
    });
    const body = await res.json();
    assert.equal(body.commentsCount, 1);
  });

  test("delete someone else's comment rejected", async () => {
    const res = await jsonFetch(ctx.base + `/api/comments/${commentId}`, {
      method: "DELETE",
      token: ctx.arjun.token,
    });
    assert.equal(res.status, 403);
  });

  test("delete own comment", async () => {
    const res = await jsonFetch(ctx.base + `/api/comments/${commentId}`, {
      method: "DELETE",
      token: ctx.maya.token,
    });
    assert.equal(res.status, 200);
  });
});
