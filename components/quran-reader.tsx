"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getCachedChapter,
  getCachedChapters,
  getSyncState,
  isSyncDue,
  recordSyncError,
  QuranChapter,
  QuranVerse,
  synchronizeOfflineQuran,
} from "@/lib/quran/offline";
import { useQuranAudioPlayer } from "@/components/quran-audio-player";
import type { VerseAudioTimestamp } from "@/lib/quran/playback";

type Resource = {
  id?: number;
  name?: string;
  authorName?: string;
  languageName?: string;
};

type Reciter = {
  id: number;
  name: string;
  arabicName?: string;
};

type ApiChapter = QuranChapter & {
  transliteratedName?: string;
  translatedName?: { name: string } | null;
};

type Catalog = {
  chapters: ApiChapter[];
  translations: Resource[];
  tafsirs: Resource[];
  reciters: Reciter[];
};

type Verse = QuranVerse & {
  translations?: Array<{
    id?: number;
    resourceId?: number;
    text?: string;
  }>;
  tafsirs?: Array<{
    id?: number;
    resourceId?: number;
    text?: string;
  }>;
};

type ChapterResponse = {
  chapter: ApiChapter;
  verses: Verse[];
};

function matchesChapterSearch(chapter: ApiChapter, query: string) {
  const searchableText = [
    chapter.id.toString(),
    chapterTitle(chapter),
    chapter.nameSimple,
    chapter.nameArabic,
    chapter.transliteratedName,
    chapter.translatedName?.name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase();

  return searchableText.includes(query);
}

function stripMarkup(value: string) {
  return value.replace(/<[^>]*>/g, "");
}

function chapterTitle(chapter: QuranChapter) {
  const name = chapter.nameSimple?.trim();
  return name ? `${chapter.id}. ${name}` : `Surah ${chapter.id}`;
}

function messageFromResponse(payload: unknown, fallback: string) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }
  return fallback;
}

export function QuranReader() {
  const {
    currentVerseKey,
    isPlaying,
    playbackError,
    recitation: currentRecitation,
    setRecitation,
    togglePlayback,
  } = useQuranAudioPlayer();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [chapters, setChapters] = useState<ApiChapter[]>([]);
  const [chapterId, setChapterId] = useState(
    () => currentRecitation?.chapterId ?? 1,
  );
  const [surahSearch, setSurahSearch] = useState("");
  const [translationId, setTranslationId] = useState("");
  const [tafsirId, setTafsirId] = useState("");
  const [reciterId, setReciterId] = useState(
    () => currentRecitation?.reciterId.toString() ?? "",
  );
  const [verses, setVerses] = useState<Verse[]>([]);
  const [cachedVerses, setCachedVerses] = useState<QuranVerse[]>([]);
  const [chapter, setChapter] = useState<ApiChapter | null>(null);
  const [chapterLoading, setChapterLoading] = useState(true);
  const [chapterDataKey, setChapterDataKey] = useState("");
  const [chapterError, setChapterError] = useState("");
  const [catalogError, setCatalogError] = useState("");
  const [syncMessage, setSyncMessage] = useState("");
  const [audioError, setAudioError] = useState("");
  const [audioDataKey, setAudioDataKey] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const syncingRef = useRef(false);
  const verseElements = useRef(new Map<string, HTMLElement>());

  const refreshOfflineCache = useCallback(async () => {
    try {
      const [savedChapters, syncState] = await Promise.all([
        getCachedChapters(),
        getSyncState(),
      ]);
      if (savedChapters.length) {
        setChapters((current) => (current.length ? current : savedChapters));
      }
      setLastSyncedAt(syncState.syncedAt);
      if (syncState.lastError) setSyncMessage(syncState.lastError);
    } catch {
      setSyncMessage("Offline storage is unavailable in this browser.");
    }
  }, []);

  const synchronize = useCallback(async () => {
    if (!isOnline || syncingRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    setSyncMessage("");
    try {
      const state = await synchronizeOfflineQuran();
      setLastSyncedAt(state.syncedAt);
      setSyncMessage(
        "Arabic text is saved on this device for offline reading.",
      );
      const savedVerses = await getCachedChapter(chapterId);
      if (savedVerses.length) setCachedVerses(savedVerses);
      await refreshOfflineCache();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Offline Quran text could not be synced.";
      setSyncMessage(message);
      try {
        await recordSyncError(message);
      } catch (storageError) {
        console.error("Could not save Quran sync status", storageError);
      }
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [chapterId, isOnline, refreshOfflineCache]);

  useEffect(() => {
    const updateOnlineState = () => setIsOnline(navigator.onLine);
    updateOnlineState();
    window.addEventListener("online", updateOnlineState);
    window.addEventListener("offline", updateOnlineState);
    return () => {
      window.removeEventListener("online", updateOnlineState);
      window.removeEventListener("offline", updateOnlineState);
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/quran/catalog")
      .then(async (response) => {
        const payload = (await response.json()) as Catalog & { error?: string };
        if (!response.ok)
          throw new Error(payload.error ?? "Catalog unavailable.");
        return payload;
      })
      .then(async (data) => {
        if (!active) return;
        setCatalog(data);
        setChapters(data.chapters);
        setChapterId((current) =>
          data.chapters.some((item) => item.id === current)
            ? current
            : (data.chapters[0]?.id ?? 1),
        );
        setTranslationId(
          data.translations.find((item) => item.id)?.id?.toString() ?? "",
        );
        setTafsirId(data.tafsirs.find((item) => item.id)?.id?.toString() ?? "");
        setReciterId((current) =>
          data.reciters.some((item) => item.id.toString() === current)
            ? current
            : (data.reciters[0]?.id.toString() ?? ""),
        );
        setCatalogError("");
      })
      .catch(async (error: unknown) => {
        if (!active) return;
        setCatalogError(
          error instanceof Error
            ? error.message
            : "Quran resources are temporarily unavailable.",
        );
        try {
          const cachedChapters = await getCachedChapters();
          if (active && cachedChapters.length) setChapters(cachedChapters);
        } catch {
          if (active)
            setSyncMessage("Offline storage is unavailable in this browser.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) void refreshOfflineCache();
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [refreshOfflineCache]);

  useEffect(() => {
    let active = true;
    const requestKey = `${chapterId}:${translationId}:${tafsirId}`;

    const query = new URLSearchParams();
    if (translationId) query.set("translation", translationId);
    if (tafsirId) query.set("tafsir", tafsirId);
    const suffix = query.size ? `?${query.toString()}` : "";

    fetch(`/api/quran/chapters/${chapterId}${suffix}`)
      .then(async (response) => {
        const payload = (await response.json()) as
          | ChapterResponse
          | { error?: string };
        if (!response.ok) {
          throw new Error(messageFromResponse(payload, "Chapter unavailable."));
        }
        return payload as ChapterResponse;
      })
      .then((payload) => {
        if (!active) return;
        setChapter(payload.chapter);
        setVerses(payload.verses);
        setCachedVerses([]);
        setChapterError("");
        setChapterDataKey(requestKey);
      })
      .catch(async (error: unknown) => {
        if (!active) return;
        try {
          const savedVerses = await getCachedChapter(chapterId);
          if (!active) return;
          if (savedVerses.length) {
            setCachedVerses(savedVerses);
            setChapterError(
              "Showing synced Arabic text. Translation and explanation need an internet connection.",
            );
          } else {
            setChapterError(
              error instanceof Error
                ? error.message
                : "This chapter could not be loaded.",
            );
          }
          setChapterDataKey(requestKey);
        } catch {
          if (active) {
            setChapterError(
              "This chapter could not be loaded or saved offline.",
            );
            setChapterDataKey(requestKey);
          }
        }
      })
      .finally(() => {
        if (active) setChapterLoading(false);
      });

    return () => {
      active = false;
    };
  }, [chapterId, tafsirId, translationId]);

  useEffect(() => {
    if (!reciterId || !catalog) {
      return;
    }
    let active = true;
    const requestKey = `${chapterId}:${reciterId}`;
    const selectedChapter = catalog.chapters.find(
      (item) => item.id === chapterId,
    );
    const selectedReciter = catalog.reciters.find(
      (item) => item.id.toString() === reciterId,
    );
    fetch(`/api/quran/audio?chapter=${chapterId}&reciter=${reciterId}`)
      .then(async (response) => {
        const payload = (await response.json()) as {
          audio?: {
            audioUrl?: string;
            timestamps?: VerseAudioTimestamp[];
          };
          error?: string;
        };
        if (!response.ok)
          throw new Error(payload.error ?? "Recitation unavailable.");
        if (!payload.audio?.audioUrl)
          throw new Error("No audio file is available.");
        return {
          audioUrl: payload.audio.audioUrl,
          timestamps: Array.isArray(payload.audio.timestamps)
            ? payload.audio.timestamps
            : [],
        };
      })
      .then(({ audioUrl, timestamps }) => {
        if (active) {
          setRecitation({
            audioUrl,
            chapterId,
            chapterTitle: selectedChapter
              ? chapterTitle(selectedChapter)
              : `Surah ${chapterId}`,
            reciterId: Number(reciterId),
            reciterName: selectedReciter?.name ?? "Selected reciter",
            timestamps,
          });
          setAudioError("");
          setAudioDataKey(requestKey);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setAudioError(
            error instanceof Error ? error.message : "Recitation unavailable.",
          );
          setAudioDataKey(requestKey);
        }
      });

    return () => {
      active = false;
    };
  }, [catalog, chapterId, reciterId, setRecitation]);

  useEffect(() => {
    let active = true;
    const handleSyncError = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (typeof detail === "string") setSyncMessage(detail);
    };
    const handleSyncSuccess = () => {
      setSyncMessage(
        "Arabic text is saved on this device for offline reading.",
      );
      void refreshOfflineCache();
    };
    window.addEventListener("purity:quran-sync-error", handleSyncError);
    window.addEventListener("purity:quran-sync-success", handleSyncSuccess);
    void isSyncDue()
      .then((due) => {
        if (active && due) void synchronize();
      })
      .catch(() => {
        if (active)
          setSyncMessage("Could not check the offline text sync status.");
      });

    const handleOnline = () => {
      void isSyncDue()
        .then((due) => {
          if (due) void synchronize();
        })
        .catch(() =>
          setSyncMessage("Could not check the offline text sync status."),
        );
    };
    window.addEventListener("online", handleOnline);
    return () => {
      active = false;
      window.removeEventListener("purity:quran-sync-error", handleSyncError);
      window.removeEventListener(
        "purity:quran-sync-success",
        handleSyncSuccess,
      );
      window.removeEventListener("online", handleOnline);
    };
  }, [refreshOfflineCache, synchronize]);

  const chapterRequestKey = `${chapterId}:${translationId}:${tafsirId}`;
  const chapterDataIsCurrent = chapterDataKey === chapterRequestKey;
  const isChapterLoading = !chapterDataIsCurrent || chapterLoading;
  const shownVerses: Verse[] = !chapterDataIsCurrent
    ? []
    : verses.length > 0
      ? verses
      : cachedVerses.map((verse) => ({ ...verse }));
  const activeChapter = chapterDataIsCurrent
    ? (chapter ?? chapters.find((item) => item.id === chapterId) ?? null)
    : (chapters.find((item) => item.id === chapterId) ?? null);
  const activeChapterError = chapterDataIsCurrent ? chapterError : "";
  const normalizedSurahSearch = surahSearch.trim().toLocaleLowerCase();
  const visibleChapters = chapters.filter(
    (item) =>
      item.id === chapterId ||
      !normalizedSurahSearch ||
      matchesChapterSearch(item, normalizedSurahSearch),
  );
  const audioRequestKey = `${chapterId}:${reciterId}`;
  const audioIsCurrent = audioDataKey === audioRequestKey;
  const activeRecitation =
    currentRecitation?.chapterId === chapterId &&
    currentRecitation.reciterId.toString() === reciterId
      ? currentRecitation
      : null;
  const activeAudioUrl =
    audioIsCurrent && activeRecitation ? activeRecitation.audioUrl : "";
  const activeAudioTimestamps = activeRecitation?.timestamps ?? [];
  const activeAudioError = audioIsCurrent ? audioError : "";
  const activeVerseKey =
    activeRecitation && currentVerseKey ? currentVerseKey : "";
  const translation = catalog?.translations.find(
    (item) => item.id?.toString() === translationId,
  );
  const tafsir = catalog?.tafsirs.find(
    (item) => item.id?.toString() === tafsirId,
  );
  useEffect(() => {
    if (!activeVerseKey) return;
    const element = verseElements.current.get(activeVerseKey);
    if (!element) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "auto"
      : "smooth";
    element.scrollIntoView({ behavior, block: "center" });
  }, [activeVerseKey]);

  return (
    <section className="quran-reader" aria-label="Quran reader">
      <section className="card quran-intro">
        <p className="eyebrow">Read, listen, and reflect</p>
        <p className="soft small">
          Arabic Quran text is from Quran Foundation. Translations and tafsir
          are shown as provided by their credited contributors.
        </p>
      </section>

      <section className="card quran-controls" aria-label="Reader options">
        <label>
          Search surahs
          <input
            className="reader-select"
            type="search"
            value={surahSearch}
            onChange={(event) => setSurahSearch(event.target.value)}
            placeholder="Search by name or number"
            autoComplete="off"
          />
        </label>
        <label>
          Surah
          <select
            className="reader-select"
            value={chapterId}
            onChange={(event) => setChapterId(Number(event.target.value))}
          >
            {chapters.length
              ? visibleChapters.map((item) => (
                  <option key={item.id} value={item.id}>
                    {chapterTitle(item)}
                  </option>
                ))
              : Array.from({ length: 114 }, (_, index) => index + 1)
                  .filter(
                    (id) =>
                      id === chapterId ||
                      !normalizedSurahSearch ||
                      `surah ${id}`.includes(normalizedSurahSearch) ||
                      id.toString().includes(normalizedSurahSearch),
                  )
                  .map((id) => (
                    <option key={id} value={id}>
                      Surah {id}
                    </option>
                  ))}
          </select>
        </label>
        {normalizedSurahSearch &&
          !chapters.some((item) =>
            matchesChapterSearch(item, normalizedSurahSearch),
          ) && (
            <p className="small soft" role="status">
              No matching surahs.
            </p>
          )}

        <label>
          Translation
          <select
            className="reader-select"
            value={translationId}
            onChange={(event) => setTranslationId(event.target.value)}
            disabled={!catalog?.translations.length}
          >
            <option value="">Arabic only</option>
            {catalog?.translations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.authorName ? ` — ${item.authorName}` : ""}
              </option>
            ))}
          </select>
        </label>

        <label>
          Tafsir
          <select
            className="reader-select"
            value={tafsirId}
            onChange={(event) => setTafsirId(event.target.value)}
            disabled={!catalog?.tafsirs.length}
          >
            <option value="">No tafsir</option>
            {catalog?.tafsirs.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.authorName ? ` — ${item.authorName}` : ""}
              </option>
            ))}
          </select>
        </label>
      </section>

      {catalogError && (
        <p className="banner" role="status">
          {catalogError}
          {chapters.length > 0 &&
            " Showing available offline chapters where possible."}
        </p>
      )}
      {syncMessage && (
        <p className="small soft" role="status">
          {syncing ? "Syncing Arabic text…" : syncMessage}
          {lastSyncedAt && (
            <> Last synced {new Date(lastSyncedAt).toLocaleDateString()}.</>
          )}
        </p>
      )}
      {!syncing && lastSyncedAt && !syncMessage && (
        <p className="small soft">
          Arabic text saved on this device · Last synced{" "}
          {new Date(lastSyncedAt).toLocaleDateString()}
        </p>
      )}
      {activeChapterError && (
        <p className="banner" role="status">
          {activeChapterError}
        </p>
      )}

      <section className="card quran-audio">
        <label>
          Reciter
          <select
            className="reader-select"
            value={reciterId}
            onChange={(event) => setReciterId(event.target.value)}
            disabled={!catalog?.reciters.length}
          >
            {!catalog?.reciters.length && (
              <option value="">Unavailable offline</option>
            )}
            {catalog?.reciters.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        {activeAudioUrl ? (
          <>
            {isPlaying ? (
              <p className="small soft">
                Recitation is playing. Use the mini-player or Space to pause.
              </p>
            ) : (
              <button
                className="quran-audio-play"
                type="button"
                onClick={togglePlayback}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z" fill="currentColor" />
                </svg>
                Play recitation
              </button>
            )}
            {playbackError && (
              <p className="small soft" role="status">
                {playbackError}
              </p>
            )}
            {!activeAudioTimestamps.length && (
              <p className="small soft" role="status">
                Ayah highlighting is not available for this recitation.
              </p>
            )}
          </>
        ) : (
          <p
            className="small soft"
            role={activeAudioError ? "status" : undefined}
          >
            {activeAudioError ||
              (reciterId && catalog
                ? "Loading recitation…"
                : "Choose a reciter to listen when online.")}
          </p>
        )}
      </section>

      {isChapterLoading && !shownVerses.length ? (
        <p className="soft" role="status">
          Loading chapter…
        </p>
      ) : shownVerses.length ? (
        <>
          <header className="quran-chapter-heading">
            <h1>
              {activeChapter
                ? chapterTitle(activeChapter)
                : `Surah ${chapterId}`}
            </h1>
            {activeChapter?.nameArabic && (
              <p lang="ar" dir="rtl" className="quran-surah-arabic">
                {activeChapter.nameArabic}
              </p>
            )}
            {activeChapter?.translatedName?.name && (
              <p className="small soft">{activeChapter.translatedName.name}</p>
            )}
          </header>
          {shownVerses.map((verse) => {
            const verseKey =
              verse.verseKey || `${chapterId}:${verse.verseNumber}`;
            return (
              <article
                aria-current={activeVerseKey === verseKey ? "true" : undefined}
                className="card quran-verse"
                key={verse.id}
                ref={(element) => {
                  if (element) verseElements.current.set(verseKey, element);
                  else verseElements.current.delete(verseKey);
                }}
              >
                <p className="quran-verse-reference">{verseKey}</p>
                <p lang="ar" dir="rtl" className="quran-verse-arabic">
                  {verse.textUthmani}
                </p>
                {verse.translations?.map(
                  (item, index) =>
                    item.text && (
                      <p className="quran-translation" key={item.id ?? index}>
                        {stripMarkup(item.text)}
                      </p>
                    ),
                )}
                {verse.tafsirs?.map(
                  (item, index) =>
                    item.text && (
                      <details className="quran-tafsir" key={item.id ?? index}>
                        <summary>
                          Explanation
                          {tafsir?.name ? ` · ${tafsir.name}` : ""}
                        </summary>
                        <p>{stripMarkup(item.text)}</p>
                        {tafsir?.authorName && (
                          <p className="small soft">
                            Tafsir by {tafsir.authorName}
                          </p>
                        )}
                      </details>
                    ),
                )}
              </article>
            );
          })}
        </>
      ) : (
        !isChapterLoading && (
          <section className="card">
            <h2>Arabic text is not available yet</h2>
            <p className="soft">
              Connect to the internet and configure Quran Foundation access to
              load and save this chapter for offline reading.
            </p>
            <button
              className="secondary-button"
              type="button"
              onClick={() => void synchronize()}
              disabled={!isOnline || syncing}
            >
              {syncing ? "Syncing…" : "Try loading again"}
            </button>
          </section>
        )
      )}

      {(translation || tafsir) && (
        <p className="small soft quran-attribution">
          {translation && (
            <>
              Translation: {translation.name}
              {translation.authorName ? ` by ${translation.authorName}` : ""}.
            </>
          )}{" "}
          {tafsir && (
            <>
              Tafsir: {tafsir.name}
              {tafsir.authorName ? ` by ${tafsir.authorName}` : ""}.
            </>
          )}
        </p>
      )}
    </section>
  );
}
