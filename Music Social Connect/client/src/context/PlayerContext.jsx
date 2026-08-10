import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { useToast } from "./ToastContext.jsx";

const PlayerContext = createContext();

export const PlayerProvider = ({ children }) => {
  const audioRef = useRef(null);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [error, setError] = useState("");
  const { toast } = useToast();

  const currentTrack = queue[currentIndex] || null;

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = volume;
    audioRef.current = audio;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnd = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (currentIndex < queue.length - 1) {
        setCurrentIndex((i) => i + 1);
      }
    };
    const onError = () => {
      setIsPlaying(false);
      setError("Unable to play this track");
      toast("Unable to play this track", "error");
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);
    audio.addEventListener("error", onError);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("error", onError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadTrack = useCallback(
    (track, index) => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.src = track.audioUrl;
      audio.load();
      setError("");
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
      setCurrentIndex(index);
      setCurrentTime(0);
      setDuration(track.duration || 0);
    },
    []
  );

  const playTrack = useCallback(
    (track, list = []) => {
      const tracks = list.length ? list : [track];
      setQueue(tracks);
      const idx = tracks.findIndex((t) => t._id === track._id);
      loadTrack(track, idx >= 0 ? idx : 0);
    },
    [loadTrack]
  );

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentTrack]);

  const seek = useCallback((time) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setCurrentTime(time);
  }, []);

  const changeVolume = useCallback((v) => {
    const audio = audioRef.current;
    const value = Math.max(0, Math.min(1, v));
    setVolume(value);
    if (audio) audio.volume = value;
  }, []);

  const next = useCallback(() => {
    if (currentIndex < queue.length - 1) {
      loadTrack(queue[currentIndex + 1], currentIndex + 1);
    } else if (queue.length) {
      loadTrack(queue[0], 0);
    }
  }, [queue, currentIndex, loadTrack]);

  const prev = useCallback(() => {
    if (currentIndex > 0) {
      loadTrack(queue[currentIndex - 1], currentIndex - 1);
    }
  }, [queue, currentIndex, loadTrack]);

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentTrack,
        currentIndex,
        isPlaying,
        currentTime,
        duration,
        volume,
        error,
        playTrack,
        toggle,
        seek,
        changeVolume,
        next,
        prev,
        setQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => useContext(PlayerContext);
