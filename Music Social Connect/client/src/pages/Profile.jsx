import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Pencil,
  Headphones,
  Disc3,
  LogIn,
} from "lucide-react";
import userService from "../services/userService.js";
import postService from "../services/postService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Avatar from "../components/Avatar.jsx";
import PostCard from "../components/PostCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import SkeletonFeed from "../components/SkeletonFeed.jsx";
import ProfileEditModal from "../components/ProfileEditModal.jsx";
import { FollowButton } from "../components/UserRow.jsx";

const Profile = () => {
  const { username } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);

  const load = useCallback(async () => {
    setData(null);
    setError("");
    try {
      setData(await userService.getProfile(username));
    } catch (err) {
      setError(err?.response?.data?.message || "Profile not found");
    }
  }, [username]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <div className="page">
        <EmptyState title={error} subtitle="This profile may not exist.">
          <Link to="/home" className="btn btn--primary">Back to Home</Link>
        </EmptyState>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page">
        <SkeletonFeed count={2} />
      </div>
    );
  }

  const { user: profile, stats, isFollowing, isOwn, posts } = data;

  const removePost = (id) =>
    setData((d) => ({ ...d, posts: d.posts.filter((p) => p._id !== id) }));

  return (
    <div className="page">
      <header className="profile">
        <div className="profile__top">
          <Avatar src={profile.profileImage} name={profile.name} size={96} />
          <div className="profile__head">
            <div className="profile__name-row">
              <h1 className="profile__name">{profile.name}</h1>
              <span className="profile__username">@{profile.username}</span>
            </div>
            {profile.bio && <p className="profile__bio">{profile.bio}</p>}

            {profile.currentlyListening?.title && (
              <div className="profile__listening">
                <Headphones size={16} />
                <div>
                  <strong>{profile.currentlyListening.title}</strong>
                  <span>{profile.currentlyListening.artist}</span>
                </div>
              </div>
            )}

            {profile.musicInterests?.length > 0 && (
              <div className="profile__interests">
                {profile.musicInterests.map((i) => (
                  <span className="chip chip--sm" key={i}>{i}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="profile__stats">
          <div className="stat">
            <strong>{stats.posts}</strong>
            <span>Posts</span>
          </div>
          <div className="stat">
            <strong>{stats.followers}</strong>
            <span>Followers</span>
          </div>
          <div className="stat">
            <strong>{stats.following}</strong>
            <span>Following</span>
          </div>
        </div>

        <div className="profile__actions">
          {isOwn ? (
            <button className="btn btn--primary" onClick={() => setEditOpen(true)}>
              <Pencil size={15} /> Edit profile
            </button>
          ) : (
            <FollowButton userId={profile._id} initialFollowing={isFollowing} />
          )}
        </div>
      </header>

      <section className="profile__posts">
        <div className="section-head">
          <h2 className="section-head__title">Posts</h2>
        </div>
        {posts.length === 0 ? (
          <EmptyState
            icon={Disc3}
            title={isOwn ? "No music moments yet" : "No music moments yet"}
            subtitle={
              isOwn
                ? "Be the first to share something."
                : `${profile.name} hasn't shared anything yet.`
            }
          />
        ) : (
          <div className="feed">
            {posts.map((p) => (
              <PostCard key={p._id} post={p} onDeleted={removePost} onLikeChange={() => {}} />
            ))}
          </div>
        )}
      </section>

      {editOpen && (
        <ProfileEditModal
          profile={profile}
          onClose={() => setEditOpen(false)}
          onSaved={(updated) => {
            setData((d) => ({ ...d, user: updated }));
            setEditOpen(false);
            toast("Profile updated");
          }}
        />
      )}
    </div>
  );
};

export default Profile;
