import type { ChapterId } from "@quranjs/api";
import { getQuranClient, QuranConfigurationError } from "@/lib/quran/server";

type RouteContext = { params: Promise<{ chapterId: string }> };

function parseResourceId(value: string | null) {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function GET(request: Request, context: RouteContext) {
  const { chapterId: chapterParam } = await context.params;
  const chapterId = Number(chapterParam);
  if (!Number.isInteger(chapterId) || chapterId < 1 || chapterId > 114) {
    return Response.json(
      { error: "Chapter must be between 1 and 114." },
      { status: 400 },
    );
  }

  const url = new URL(request.url);
  const translationParam = url.searchParams.get("translation");
  const tafsirParam = url.searchParams.get("tafsir");
  const translationId = parseResourceId(translationParam);
  const tafsirId = parseResourceId(tafsirParam);
  if ((translationParam && !translationId) || (tafsirParam && !tafsirId)) {
    return Response.json(
      { error: "Translation and tafsir IDs must be positive integers." },
      { status: 400 },
    );
  }
  const quranChapterId = String(chapterId) as ChapterId;

  try {
    const client = getQuranClient();
    const verses = await client.content.v4.verses.byChapter(quranChapterId, {
      language: "en",
      perPage: 300,
      words: false,
      translations: translationId ? [translationId] : [],
      tafsirs: tafsirId ? [tafsirId] : [],
    });
    const chapter = await client.content.v4.chapters.get(quranChapterId, {
      language: "en",
    });
    return Response.json({ chapter, verses });
  } catch (error) {
    if (error instanceof QuranConfigurationError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    console.error("Failed to load Quran chapter", { chapterId });
    return Response.json(
      {
        error:
          "This chapter could not be loaded. Try again when you are online.",
      },
      { status: 502 },
    );
  }
}
