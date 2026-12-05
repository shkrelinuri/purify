"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  getVerseKeyAtTime,
  type VerseAudioTimestamp,
} from "@/lib/quran/playback";

export type QuranRecitation = {
  audioUrl: string;
  chapterId: number;
  chapterTitle: string;
  reciterId: number;
  reciterName: string;
  timestamps: VerseAudioTimestamp[];
};

function formatAudioTime(seconds: number) {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

type QuranAudioPlayerContextValue = {
  recitation: QuranRecitation | null;
  currentVerseKey: string | null;
  isPlaying: boolean;
  playbackError: string;
  setRecitation: (recitation: QuranRecitation) => void;
  togglePlayback: () => void;
};

const QuranAudioPlayerContext =
  createContext<QuranAudioPlayerContextValue | null>(null);

export function QuranAudioPlayerProvider({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isQuranPage = pathname === "/quran";
  const audioRef = useRef<HTMLAudioElement>(null);
  const [recitation, setRecitationState] = useState<QuranRecitation | null>(
    null,
  );
  const [currentVerseKey, setCurrentVerseKey] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackError, setPlaybackError] = useState("");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const setRecitation = useCallback((nextRecitation: QuranRecitation) => {
    setRecitationState(nextRecitation);
  }, []);

  const togglePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !recitation) return;

    if (audio.paused) {
      setPlaybackError("");
      void audio.play().catch((error: unknown) => {
        console.error("Could not start Quran recitation", error);
        setPlaybackError("Playback could not start. Try the player controls.");
      });
    } else {
      audio.pause();
    }
  }, [recitation]);

  useEffect(() => {
    if (!recitation || !isQuranPage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.code !== "Space" ||
        event.repeat ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(
          "input, textarea, select, button, a, audio, summary, [role='button'], [contenteditable='true'], [tabindex]:not([tabindex='-1'])",
        )
      ) {
        return;
      }
      if (target instanceof HTMLElement && target.isContentEditable) return;

      event.preventDefault();
      togglePlayback();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isQuranPage, recitation, togglePlayback]);

  const contextValue = useMemo(
    () => ({
      recitation,
      currentVerseKey,
      isPlaying,
      playbackError,
      setRecitation,
      togglePlayback,
    }),
    [
      currentVerseKey,
      isPlaying,
      playbackError,
      recitation,
      setRecitation,
      togglePlayback,
    ],
  );
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <QuranAudioPlayerContext.Provider value={contextValue}>
      <div
        className="quran-audio-scope"
        data-player-active={isPlaying ? "true" : "false"}
        data-quran-page={isQuranPage ? "true" : "false"}
      >
        {children}
        {recitation && (
          <section
            className="card quran-mini-player"
            aria-label="Quran recitation player"
            hidden={!isQuranPage || !isPlaying}
          >
            <div className="quran-mini-player-main">
              <div className="quran-mini-player-heading">
                <strong>{recitation.chapterTitle}</strong>
                <p className="small soft">
                  {recitation.reciterName} · {isPlaying ? "Playing" : "Paused"}
                </p>
              </div>
              <button
                className="quran-mini-player-toggle"
                type="button"
                aria-label={isPlaying ? "Pause recitation" : "Play recitation"}
                aria-pressed={isPlaying}
                onClick={togglePlayback}
              >
                {isPlaying ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 5h4v14H7zM14 5h4v14h-4z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5v14l11-7z" fill="currentColor" />
                  </svg>
                )}
              </button>
            </div>
            <input
              className="quran-mini-player-seek"
              type="range"
              aria-label="Seek recitation"
              aria-valuetext={`${formatAudioTime(currentTime)} of ${formatAudioTime(duration)}`}
              min={0}
              max={Math.max(duration, 1)}
              step={1}
              value={Math.min(currentTime, duration)}
              disabled={!duration}
              style={{
                backgroundImage: `linear-gradient(to right, var(--primary) ${progress}%, var(--line) ${progress}%)`,
              }}
              onChange={(event) => {
                const nextTime = Number(event.currentTarget.value);
                const audio = audioRef.current;
                if (!audio) return;
                audio.currentTime = nextTime;
                setCurrentTime(nextTime);
                const nextVerseKey = getVerseKeyAtTime(
                  recitation.timestamps,
                  nextTime,
                );
                setCurrentVerseKey(nextVerseKey);
              }}
            />
            <audio
              ref={audioRef}
              className="quran-audio-element"
              aria-hidden="true"
              preload="none"
              src={recitation.audioUrl}
              onLoadStart={() => {
                setCurrentVerseKey(null);
                setIsPlaying(false);
                setPlaybackError("");
                setCurrentTime(0);
                setDuration(0);
              }}
              onLoadedMetadata={(event) => {
                const nextDuration = event.currentTarget.duration;
                setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
              }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => {
                setIsPlaying(false);
                setCurrentVerseKey(null);
              }}
              onTimeUpdate={(event) => {
                const audio = event.currentTarget;
                setCurrentTime(audio.currentTime);
                if (Number.isFinite(audio.duration)) {
                  setDuration(audio.duration);
                }
                const nextVerseKey = getVerseKeyAtTime(
                  recitation.timestamps,
                  audio.currentTime,
                );
                setCurrentVerseKey((current) =>
                  current === nextVerseKey ? current : nextVerseKey,
                );
              }}
              onError={() => {
                setIsPlaying(false);
                setPlaybackError("This recitation could not be loaded.");
              }}
            >
              Your browser does not support audio playback.
            </audio>
          </section>
        )}
      </div>
    </QuranAudioPlayerContext.Provider>
  );
}

export function useQuranAudioPlayer() {
  const context = useContext(QuranAudioPlayerContext);
  if (!context) {
    throw new Error(
      "useQuranAudioPlayer must be used within QuranAudioPlayerProvider.",
    );
  }
  return context;
}
