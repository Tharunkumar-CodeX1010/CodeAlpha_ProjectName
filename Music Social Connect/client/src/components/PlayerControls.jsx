import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { usePlayer } from "../context/PlayerContext.jsx";
import { formatTime } from "../utils/helpers.js";

const PlayerControls = ({ compact = false }) => {
  const {
    currentTrack,
    isPlaying,
    toggle,
    seek,
    currentTime,
    duration,
    next,
    prev,
    volume,
    changeVolume,
  } = usePlayer();

  if (!currentTrack) return null;

  const progress = duration ? (currentTime / duration) * 100 : 0;

  const onSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    seek(ratio * (duration || 0));
  };

  return (
    <div className={`player-controls ${compact ? "player-controls--compact" : ""}`}>
      <div className="player-controls__track">
        <img
          className="player-controls__cover"
          src={currentTrack.coverImage}
          alt={currentTrack.title}
        />
        <div className="player-controls__meta">
          <strong>{currentTrack.title}</strong>
          <span>{currentTrack.artist}</span>
        </div>
      </div>

      <div className="player-controls__main">
        <div className="player-controls__buttons">
          <button className="icon-btn" onClick={prev} aria-label="Previous track">
            <SkipBack size={18} />
          </button>
          <button
            className="icon-btn icon-btn--solid icon-btn--play"
            onClick={toggle}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button className="icon-btn" onClick={next} aria-label="Next track">
            <SkipForward size={18} />
          </button>
        </div>
        <div className="player-controls__bar">
          <span className="player-controls__time">{formatTime(currentTime)}</span>
          <div className="player-controls__progress" onClick={onSeek}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <span className="player-controls__time">{formatTime(duration || currentTrack.duration)}</span>
        </div>
      </div>

      <div className="player-controls__volume">
        <button
          className="icon-btn"
          onClick={() => changeVolume(volume > 0 ? 0 : 0.8)}
          aria-label={volume > 0 ? "Mute" : "Unmute"}
        >
          {volume > 0 ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => changeVolume(parseFloat(e.target.value))}
          aria-label="Volume"
          className="player-controls__slider"
        />
      </div>
    </div>
  );
};

export default PlayerControls;
