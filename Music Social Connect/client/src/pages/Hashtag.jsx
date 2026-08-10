import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Hash, ArrowLeft } from "lucide-react";
import postService from "../services/postService.js";
import PostCard from "../components/PostCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import SkeletonFeed from "../components/SkeletonFeed.jsx";

const Hashtag = () => {
  const { tag } = useParams();
  const [posts, setPosts] = useState(null);

  const load = useCallback(async () => {
    setPosts(null);
    try {
      setPosts(await postService.getByHashtag(tag));
    } catch {
      setPosts([]);
    }
  }, [tag]);

  useEffect(() => {
    load();
  }, [load]);

  const removePost = (id) => setPosts((prev) => prev.filter((p) => p._id !== id));

  return (
    <div className="page">
      <Link to="/discover" className="back-link">
        <ArrowLeft size={16} /> Back
      </Link>
      <header className="page__head">
        <h1 className="page__title">
          <Hash size={24} /> #{tag}
        </h1>
        <p className="page__sub">All music moments tagged #{tag}.</p>
      </header>

      {posts === null ? (
        <SkeletonFeed count={2} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Hash}
          title="No posts here yet"
          subtitle="Be the first to share a moment with this tag."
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

export default Hashtag;
