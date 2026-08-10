import { useState, useEffect } from "react";
import { Disc3, Headphones } from "lucide-react";
import musicService from "../services/musicService.js";
import userService from "../services/userService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { usePlayer } from "../context/PlayerContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import SkeletonFeed from "../components/SkeletonFeed.jsx";
import { formatTime } from "../utils/helpers.js";

const GENRES = ["All", "Lo-Fi", "Synthwave", "Rock", "Jazz", "Indian", "Hip-Hop", "Indie"];

const Music = () => {
  const [tracks, setTracks] = useState(null);
  const [genre, setGenre] = useState("All");
  const { playTrack, currentTrack, isPlaying, toggle, setQueue } = usePlayer();
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    setTracks(null);
    musicService
      .getByGenre(genre === "All" ? "" : genre)
      .then(setTracks)
      .catch(() => setTracks([]));
  }, [genre]);

  const playFrom = (track, list) => {
    setQueue(list);
    playTrack(track, list);
  };

  const setListening = async (track) => {
    try {
      await userService.updateProfile({
        currentlyListening: { title: track.title, artist: track.artist },
      });
      await refreshUser();
      toast(`Now listening: ${track.title}`);
    } catch {
      toast("Unable to update currently listening", "error");
    }
  };

  const isCurrent = (t) => currentTrack?._id === t._id;

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">
          <Headphones size={22} /> Music Library
        </h1>
        <p className="page__sub">Original demo tracks — curated for the Connectly community.</p>
      </header>

      <div className="genre-tabs" role="tablist" aria-label="Filter by genre">
        {GENRES.map((g) => (
          <button
            key={g}
            className={`chip ${genre === g ? "chip--active" : ""}`}
            onClick={() => setGenre(g)}
          >
            {g}
          </button>
        ))}
      </div>

      {tracks === null ? (
        <SkeletonFeed count={3} />
      ) : tracks.length === 0 ? (
        <div className="empty-state">
          <Disc3 size={28} />
          <h3>No tracks in this genre yet</h3>
        </div>
      ) : (
        <div className="music-grid">
          {tracks.map((t, i) => {
            const playing = isCurrent(t) && isPlaying;
            return (
              <div className="track-tile track-tile--lg" key={t._id}>
                <div className="track-tile__cover">
                  <img src={t.coverImage} alt={t.title} />
                  <button
                    className="track-tile__play"
                    onClick={() =>
                      isCurrent(t) ? toggle() : playFrom(t, tracks)
                    }
                    aria-label={playing ? `Pause ${t.title}` : `Play ${t.title}`}
                  >
                    <Disc3 size={20} />
                  </button>
                </div>
                <strong className="track-tile__title">{t.title}</strong>
                <span className="track-tile__artist">{t.artist}</span>
                <span className="track-tile__meta">
                  {t.genre} · {formatTime(t.duration)}
                </span>
                <button
                  className={`btn btn--small ${user?.currentlyListening?.title === t.title ? "btn--ghost" : "btn--outline"}`}
                  onClick={() => setListening(t)}
                >
                  {user?.currentlyListening?.title === t.title
                    ? "Now listening"
                    : "Currently listening"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Music;
