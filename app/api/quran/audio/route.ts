import type { ChapterId } from "@quranjs/api";
import { getQuranClient, QuranConfigurationError } from "@/lib/quran/server";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const chapterId = Number(query.get("chapter"));
  const reciterId = Number(query.get("reciter"));

  if (
    !Number.isInteger(chapterId) ||
    chapterId < 1 ||
    chapterId > 114 ||
    !Number.isInteger(reciterId) ||
    reciterId < 1
  ) {
    return Response.json(
      { error: "Choose a valid chapter and reciter." },
      { status: 400 },
    );
  }

  try {
    const client = getQuranClient();
    const audio = await client.content.v4.audio.chapterRecitation.get(
      String(reciterId),
      String(chapterId) as ChapterId,
      { segments: true },
    );
    return Response.json({ audio });
  } catch (error) {
    if (error instanceof QuranConfigurationError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    console.error("Failed to load chapter recitation", {
      chapterId,
      reciterId,
    });
    return Response.json(
      { error: "This recitation is not available right now." },
      { status: 502 },
    );
  }
}
