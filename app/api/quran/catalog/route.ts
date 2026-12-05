import { getQuranClient, QuranConfigurationError } from "@/lib/quran/server";

export async function GET() {
  try {
    const client = getQuranClient();
    const [chapters, translations, tafsirs, reciters] = await Promise.all([
      client.content.v4.chapters.list({ language: "en" }),
      client.content.v4.resources.translations.list({ language: "en" }),
      client.content.v4.resources.tafsirs.list({ language: "en" }),
      client.content.v4.resources.chapterReciters.list(),
    ]);

    return Response.json({
      chapters,
      translations: translations.filter(
        (resource) => resource.languageName?.toLowerCase() === "english",
      ),
      tafsirs: tafsirs.filter(
        (resource) => resource.languageName?.toLowerCase() === "english",
      ),
      reciters,
    });
  } catch (error) {
    if (error instanceof QuranConfigurationError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    console.error("Failed to load Quran reader catalog.");
    return Response.json(
      { error: "The Quran reader catalog is temporarily unavailable." },
      { status: 502 },
    );
  }
}
