import { useState, useEffect, useCallback } from "react";
import { Bookmark } from "lucide-react";
import postService from "../services/postService.js";
import PostCard from "../components/PostCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import SkeletonFeed from "../components/SkeletonFeed.jsx";

const Saved = () => {
  const [posts, setPosts] = useState(null);

  const load = useCallback(async () => {
    setPosts(null);
    try {
      setPosts(await postService.getSaved());
    } catch {
      setPosts([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const removePost = (id) => setPosts((prev) => prev.filter((p) => p._id !== id));

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">
          <Bookmark size={22} /> Saved
        </h1>
        <p className="page__sub">Music moments you want to keep close.</p>
      </header>

      {posts === null ? (
        <SkeletonFeed count={2} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Nothing saved yet"
          subtitle="Your saved music moments will appear here."
        />
      ) : (
        <div className="feed">
          {posts.map((p) => (
            <PostCard key={p._id} post={p} onDeleted={removePost} onLikeChange={() => {}} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Saved;
