import { describe, expect, it } from "vitest";
import { getQuranServiceConfig, QuranConfigurationError } from "./config";

describe("Quran Foundation environment configuration", () => {
  it("uses the Prelive hosts for Prelive credentials", () => {
    expect(getQuranServiceConfig("prelive")).toEqual({
      gatewayUrl: "https://apis-prelive.quran.foundation",
      oauth2BaseUrl: "https://prelive-oauth2.quran.foundation",
    });
  });

  it("uses Production hosts when the environment is omitted", () => {
    expect(getQuranServiceConfig(undefined)).toEqual({
      gatewayUrl: "https://apis.quran.foundation",
      oauth2BaseUrl: "https://oauth2.quran.foundation",
    });
  });

  it("rejects unsupported environment names", () => {
    expect(() => getQuranServiceConfig("staging")).toThrow(
      QuranConfigurationError,
    );
  });
});
