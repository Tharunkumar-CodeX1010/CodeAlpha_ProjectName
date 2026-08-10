import { useState, useEffect } from "react";
import { Flame, TrendingUp, Users, Disc3 } from "lucide-react";
import { Link } from "react-router-dom";
import postService from "../services/postService.js";
import musicService from "../services/musicService.js";
import userService from "../services/userService.js";
import PostCard from "../components/PostCard.jsx";
import UserRow from "../components/UserRow.jsx";
import SkeletonFeed from "../components/SkeletonFeed.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { usePlayer } from "../context/PlayerContext.jsx";
import { formatTime } from "../utils/helpers.js";

const TrackTile = ({ track, onPlay }) => {
  const { currentTrack, isPlaying, toggle } = usePlayer();
  const isCurrent = currentTrack?._id === track._id;
  const playing = isCurrent && isPlaying;

  return (
    <div className="track-tile">
      <div className="track-tile__cover">
        <img src={track.coverImage} alt={track.title} />
        <button
          className="track-tile__play"
          onClick={() => (isCurrent ? toggle() : onPlay(track))}
          aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
        >
          <Disc3 size={18} />
        </button>
      </div>
      <strong className="track-tile__title">{track.title}</strong>
      <span className="track-tile__artist">{track.artist}</span>
      <span className="track-tile__meta">{track.genre} · {formatTime(track.duration)}</span>
    </div>
  );
};

const Discover = () => {
  const [tracks, setTracks] = useState([]);
  const [users, setUsers] = useState([]);
  const [tags, setTags] = useState([]);
  const [posts, setPosts] = useState(null);
  const { playTrack, setQueue } = usePlayer();

  useEffect(() => {
    musicService.getTrending().then(setTracks).catch(() => {});
    userService.getPopular().then(setUsers).catch(() => {});
    musicService.getTrendingHashtags().then(setTags).catch(() => {});
    postService
      .getDiscover()
      .then(setPosts)
      .catch(() => setPosts([]));
  }, []);

  const playAll = () => {
    if (tracks.length) playTrack(tracks[0], tracks);
  };

  const playFrom = (track) => {
    const idx = tracks.findIndex((t) => t._id === track._id);
    setQueue(tracks);
    playTrack(track, tracks);
    return idx;
  };

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">Discover</h1>
        <p className="page__sub">Trending music, voices and conversations.</p>
      </header>

      <section className="discover-section">
        <div className="section-head section-head--row">
          <h2 className="section-head__title">
            <TrendingUp size={18} /> Trending Music
          </h2>
          <button className="btn btn--small btn--ghost" onClick={playAll}>
            Play all
          </button>
        </div>
        <div className="track-row">
          {tracks.map((t) => (
            <TrackTile key={t._id} track={t} onPlay={playFrom} />
          ))}
        </div>
      </section>

      <section className="discover-section">
        <div className="section-head section-head--row">
          <h2 className="section-head__title">
            <Users size={18} /> Popular Users
          </h2>
          <Link to="/search" className="btn btn--small btn--ghost">
            Find people
          </Link>
        </div>
        <div className="user-grid">
          {users.map((u) => (
            <UserRow key={u._id} user={u} />
          ))}
        </div>
      </section>

      <section className="discover-section">
        <div className="section-head section-head--row">
          <h2 className="section-head__title">
            <Flame size={18} /> Trending Hashtags
          </h2>
        </div>
        <div className="tag-cloud">
          {tags.map((t) => (
            <Link key={t.tag} to={`/hashtag/${t.tag}`} className="chip chip--lg">
              #{t.tag} <span>{t.count}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="discover-section">
        <div className="section-head">
          <h2 className="section-head__title">Recent Music Posts</h2>
          <p className="section-head__sub">Fresh moments built around songs.</p>
        </div>
        {posts === null ? (
          <SkeletonFeed count={2} />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={Disc3}
            title="No music posts yet"
            subtitle="Be the first to attach a track to a moment."
          />
        ) : (
          <div className="feed">
            {posts.map((p) => (
              <PostCard key={p._id} post={p} onLikeChange={() => {}} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Discover;
