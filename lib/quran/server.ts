import "server-only";

import { createServerClient } from "@quranjs/api/server";
import {
  getQuranServiceConfig,
  QuranConfigurationError,
} from "@/lib/quran/config";

export { QuranConfigurationError } from "@/lib/quran/config";

export function getQuranClient() {
  const clientId = process.env.QF_CLIENT_ID;
  const clientSecret = process.env.QF_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new QuranConfigurationError(
      "Set QF_CLIENT_ID and QF_CLIENT_SECRET in .env.local.",
    );
  }

  return createServerClient({
    clientId,
    clientSecret,
    services: getQuranServiceConfig(process.env.QF_ENV),
    contentScopeMode: "granular",
  });
}
