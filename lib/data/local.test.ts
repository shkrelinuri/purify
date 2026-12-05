import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defaultData, loadData, saveData } from "./local";

const STORAGE_KEY = "purity-local-v1";

function clearStorage() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

describe("local data adapter", () => {
  beforeEach(() => {
    clearStorage();
  });

  afterEach(() => {
    clearStorage();
  });

  it("returns default data when nothing is stored", () => {
    const data = loadData();
    expect(data).toEqual(defaultData);
    expect(data.onboardingDone).toBe(false);
    expect(data.currentStart).toBeNull();
    expect(data.theme).toBe("system");
    expect(data.locale).toBe("en");
  });

  it("merges stored data over defaults", () => {
    saveData({ ...defaultData, onboardingDone: true, timezone: "Europe/Berlin" });
    const data = loadData();
    expect(data.onboardingDone).toBe(true);
    expect(data.timezone).toBe("Europe/Berlin");
    // Unset fields should still fall back to defaults
    expect(data.theme).toBe(defaultData.theme);
    expect(data.locale).toBe(defaultData.locale);
  });

  it("persists data across load calls", () => {
    const custom: Parameters<typeof saveData>[0] = {
      ...defaultData,
      reasons: "To protect my heart.",
      bestDays: 42,
    };
    saveData(custom);
    expect(loadData().reasons).toBe("To protect my heart.");
    expect(loadData().bestDays).toBe(42);
  });

  it("handles corrupted storage gracefully", () => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, "not valid json{{{");
    const data = loadData();
    expect(data).toEqual(defaultData);
  });

  it("handles missing storage gracefully", () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEY);
    const data = loadData();
    expect(data.onboardingDone).toBe(false);
  });

  it("does not throw when localStorage is unavailable (SSR)", () => {
    // loadData and saveData both guard on typeof window
    expect(() => loadData()).not.toThrow();
    expect(() => saveData(defaultData)).not.toThrow();
  });
});