import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import postService from "../services/postService.js";
import PostCard from "../components/PostCard.jsx";
import CommentSection from "../components/CommentSection.jsx";
import EmptyState from "../components/EmptyState.jsx";
import SkeletonFeed from "../components/SkeletonFeed.jsx";

const PostDetail = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    setPost(null);
    try {
      setPost(await postService.getPost(id));
    } catch (err) {
      setError(err?.response?.data?.message || "Post not found");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <div className="page">
        <EmptyState title={error} subtitle="This moment may have been removed.">
          <Link to="/home" className="btn btn--primary">Back to Home</Link>
        </EmptyState>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="page">
        <SkeletonFeed count={1} />
      </div>
    );
  }

  return (
    <div className="page">
      <Link to="/home" className="back-link">
        <ArrowLeft size={16} /> Back
      </Link>
      <PostCard post={post} onDeleted={() => {}} onLikeChange={() => {}} />
      <CommentSection
        postId={post._id}
        onCountChange={(fn) => setPost((p) => ({ ...p, commentsCount: fn(p.commentsCount) }))}
      />
    </div>
  );
};

export default PostDetail;
