import { useState, useEffect, useRef } from "react";
import { Search as SearchIcon, Users, Music2, FileText, Disc3 } from "lucide-react";
import userService from "../services/userService.js";
import postService from "../services/postService.js";
import musicService from "../services/musicService.js";
import { usePlayer } from "../context/PlayerContext.jsx";
import UserRow from "../components/UserRow.jsx";
import PostCard from "../components/PostCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import SkeletonFeed from "../components/SkeletonFeed.jsx";
import { formatTime } from "../utils/helpers.js";

const TABS = [
  { id: "people", label: "People", icon: Users },
  { id: "posts", label: "Posts", icon: FileText },
  { id: "music", label: "Music", icon: Music2 },
];

const Search = () => {
  const [tab, setTab] = useState("people");
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [results, setResults] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const { playTrack, setQueue } = usePlayer();
  const timer = useRef(null);

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDebounced(query.trim()), 350);
    return () => clearTimeout(timer.current);
  }, [query]);

  useEffect(() => {
    if (!debounced) {
      setResults(null);
      setHasSearched(false);
      return;
    }
    let cancelled = false;
    setHasSearched(true);
    setResults(null);

    const run = async () => {
      try {
        if (tab === "people") {
          const data = await userService.search(debounced);
          if (!cancelled) setResults(data);
        } else if (tab === "posts") {
          const data = await postService.search(debounced);
          if (!cancelled) setResults(data);
        } else {
          const data = await musicService.search(debounced);
          if (!cancelled) setResults(data);
        }
      } catch {
        if (!cancelled) setResults([]);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [debounced, tab]);

  const playTrackSearch = (track) => {
    const list = Array.isArray(results) ? results : [];
    setQueue(list);
    playTrack(track, list);
  };

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">
          <SearchIcon size={22} /> Search
        </h1>
        <p className="page__sub">Find people, music and moments.</p>
      </header>

      <div className="search-box">
        <SearchIcon size={18} />
        <input
          className="input search-box__input"
          type="search"
          placeholder={`Search ${TABS.find((t) => t.id === tab)?.label.toLowerCase()}…`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      <div className="genre-tabs" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`chip ${tab === id ? "chip--active" : ""}`}
            onClick={() => setTab(id)}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {hasSearched && results === null && <SkeletonFeed count={2} />}

      {hasSearched && results !== null && results.length === 0 && (
        <EmptyState
          icon={SearchIcon}
          title="No results"
          subtitle={`Nothing found for "${debounced}"`}
        />
      )}

      {results !== null && results.length > 0 && tab === "people" && (
        <div className="user-list">
          {results.map((u) => (
            <UserRow key={u._id} user={u} />
          ))}
        </div>
      )}

      {results !== null && results.length > 0 && tab === "posts" && (
        <div className="feed">
          {results.map((p) => (
            <PostCard key={p._id} post={p} onLikeChange={() => {}} />
          ))}
        </div>
      )}

      {results !== null && results.length > 0 && tab === "music" && (
        <div className="music-grid">
          {results.map((t) => (
            <div className="track-tile track-tile--lg" key={t._id}>
              <div className="track-tile__cover">
                <img src={t.coverImage} alt={t.title} />
                <button
                  className="track-tile__play"
                  onClick={() => playTrackSearch(t)}
                  aria-label={`Play ${t.title}`}
                >
                  <Disc3 size={20} />
                </button>
              </div>
              <strong className="track-tile__title">{t.title}</strong>
              <span className="track-tile__artist">{t.artist}</span>
              <span className="track-tile__meta">
                {t.genre} · {formatTime(t.duration)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Search;
