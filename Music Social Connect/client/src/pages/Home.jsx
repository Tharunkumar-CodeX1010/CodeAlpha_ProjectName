import { useState, useEffect, useCallback } from "react";
import { SquarePen, Disc3 } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import postService from "../services/postService.js";
import { useAuth } from "../context/AuthContext.jsx";
import PostCard from "../components/PostCard.jsx";
import PostComposer from "../components/PostComposer.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Avatar from "../components/Avatar.jsx";
import SkeletonFeed from "../components/SkeletonFeed.jsx";

const Home = () => {
  const { user } = useAuth();
  const outlet = useOutletContext() || {};
  const [posts, setPosts] = useState(null);
  const [composerOpen, setComposerOpen] = useState(false);

  const load = useCallback(async () => {
    setPosts(null);
    try {
      const data = await postService.getFeed("home");
      setPosts(data);
    } catch {
      setPosts([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const removePost = (id) => setPosts((prev) => prev.filter((p) => p._id !== id));
  const addPost = (post) => setPosts((prev) => [post, ...(prev || [])]);

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">Home</h1>
        <p className="page__sub">Fresh music moments from your circle.</p>
      </header>

      <button className="composer-prompt" onClick={() => setComposerOpen(true)}>
        <Avatar src={user?.profileImage} name={user?.name} size={40} />
        <span>Share a music moment…</span>
        <SquarePen size={18} />
      </button>

      {posts === null ? (
        <SkeletonFeed />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Disc3}
          title="No music moments yet"
          subtitle="Follow a few listeners or be the first to share something."
        >
          <button
            className="btn btn--primary"
            onClick={() => setComposerOpen(true)}
          >
            Create Post
          </button>
        </EmptyState>
      ) : (
        <div className="feed">
          {posts.map((p) => (
            <PostCard
              key={p._id}
              post={p}
              onDeleted={removePost}
              onLikeChange={() => {}}
            />
          ))}
        </div>
      )}

      {composerOpen && (
        <PostComposer
          onClose={() => setComposerOpen(false)}
          onCreated={addPost}
        />
      )}
    </div>
  );
};

export default Home;
