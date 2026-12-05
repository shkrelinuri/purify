import type { ServerClientConfig } from "@quranjs/api";

type QuranServices = NonNullable<ServerClientConfig["services"]>;
type QuranEnvironment = "prelive" | "production";

const servicesByEnvironment = {
  prelive: {
    gatewayUrl: "https://apis-prelive.quran.foundation",
    oauth2BaseUrl: "https://prelive-oauth2.quran.foundation",
  },
  production: {
    gatewayUrl: "https://apis.quran.foundation",
    oauth2BaseUrl: "https://oauth2.quran.foundation",
  },
} satisfies Record<QuranEnvironment, QuranServices>;

export class QuranConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QuranConfigurationError";
  }
}

export function getQuranServiceConfig(
  environment: string | undefined,
): QuranServices {
  const normalizedEnvironment =
    environment?.trim().toLowerCase() || "production";

  if (
    normalizedEnvironment !== "prelive" &&
    normalizedEnvironment !== "production"
  ) {
    throw new QuranConfigurationError(
      'QF_ENV must be either "prelive" or "production".',
    );
  }

  return servicesByEnvironment[normalizedEnvironment];
}
