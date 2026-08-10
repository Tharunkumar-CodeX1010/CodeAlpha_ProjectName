import { Play, Pause } from "lucide-react";
import { usePlayer } from "../context/PlayerContext.jsx";
import { formatTime } from "../utils/helpers.js";

const MusicInlinePlayer = ({ track, onPlay }) => {
  const { currentTrack, isPlaying, playTrack, toggle, currentTime, duration } =
    usePlayer();

  const isCurrent =
    currentTrack && track && currentTrack._id === track._id;
  const playing = isCurrent && isPlaying;

  const handlePlay = () => {
    if (isCurrent) {
      toggle();
    } else {
      playTrack(track);
      onPlay?.(track);
    }
  };

  const progress = isCurrent && duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="inline-player">
      <img
        className="inline-player__cover"
        src={track.coverImage || "/covers/midnight-drive.svg"}
        alt={`${track.title} cover`}
      />
      <div className="inline-player__meta">
        <strong className="inline-player__title">{track.title}</strong>
        <span className="inline-player__artist">{track.artist}</span>
        <div className="inline-player__bar" aria-hidden="true">
          <span className="inline-player__bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <button
        className="icon-btn icon-btn--solid"
        onClick={handlePlay}
        aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
      >
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </button>
    </div>
  );
};

export default MusicInlinePlayer;
