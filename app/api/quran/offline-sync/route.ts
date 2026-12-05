import { getQuranServiceConfig } from "@/lib/quran/config";
import { getQuranClient, QuranConfigurationError } from "@/lib/quran/server";

const RESOURCES = "quran_core:1";
const MAX_SYNC_PAGES = 20;

export async function POST(request: Request) {
  let syncToken: string | null = null;
  try {
    const body = (await request.json()) as { syncToken?: unknown };
    if (
      typeof body.syncToken === "string" &&
      body.syncToken.length > 0 &&
      body.syncToken.length <= 4096
    ) {
      syncToken = body.syncToken;
    } else if (body.syncToken !== null && body.syncToken !== undefined) {
      return Response.json(
        { error: "Invalid Quran sync token." },
        { status: 400 },
      );
    }
  } catch {
    return Response.json({ error: "Invalid sync request." }, { status: 400 });
  }

  try {
    const services = getQuranServiceConfig(process.env.QF_ENV);
    const client = getQuranClient();
    const mutations: unknown[] = [];
    let cursor: string | undefined;
    let nextSyncToken: string | null = null;
    let needsSnapshot = syncToken === null;
    let pageCount = 0;
    let hasMore = true;

    while (hasMore) {
      pageCount += 1;
      if (pageCount > MAX_SYNC_PAGES) {
        return Response.json(
          {
            error:
              "Quran content sync returned too many pages. Try again later.",
          },
          { status: 502 },
        );
      }

      const page = await client.content.v4.resources.sync({
        resources: RESOURCES,
        perPage: 100,
        ...(syncToken ? { syncToken } : { bootstrap: true }),
        ...(cursor ? { cursor } : {}),
      });

      mutations.push(...page.sync.mutations);
      if (
        page.sync.mutations.some(
          (mutation) =>
            mutation.type === "RESOURCE_CREATE" ||
            mutation.type === "RESOURCE_INVALIDATE",
        )
      ) {
        needsSnapshot = true;
      }

      hasMore = page.sync.hasMore;
      nextSyncToken = page.sync.nextSyncToken;
      cursor = page.sync.nextPageUrl
        ? (new URL(page.sync.nextPageUrl, services.gatewayUrl).searchParams.get(
            "cursor",
          ) ?? undefined)
        : undefined;
      if (hasMore && !cursor) {
        return Response.json(
          {
            error: "Quran content sync returned an invalid pagination cursor.",
          },
          { status: 502 },
        );
      }
    }

    if (!nextSyncToken) {
      return Response.json(
        { error: "Quran content sync did not return a checkpoint." },
        { status: 502 },
      );
    }

    const snapshot = needsSnapshot
      ? (await client.content.v4.resources.findSnapshot("quran_core", 1))
          .records
      : null;

    return Response.json({ syncToken: nextSyncToken, snapshot, mutations });
  } catch (error) {
    if (error instanceof QuranConfigurationError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    console.error("Failed to sync offline Quran text.");
    return Response.json(
      {
        error: "Offline Quran text could not be synced. Try again when online.",
      },
      { status: 502 },
    );
  }
}
