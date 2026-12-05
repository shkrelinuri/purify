import { describe, expect, it } from "vitest";
import { getVerseKeyAtTime, VerseAudioTimestamp } from "./playback";

const timestamps: VerseAudioTimestamp[] = [
  { verseKey: "1:1", timestampFrom: 0, timestampTo: 2500 },
  { verseKey: "1:2", timestampFrom: 2500, timestampTo: 5000 },
];

describe("Quran recitation verse timing", () => {
  it("finds the ayah being recited", () => {
    expect(getVerseKeyAtTime(timestamps, 1)).toBe("1:1");
    expect(getVerseKeyAtTime(timestamps, 3)).toBe("1:2");
  });

  it("moves to the next ayah at a shared timing boundary", () => {
    expect(getVerseKeyAtTime(timestamps, 2.5)).toBe("1:2");
  });

  it("returns no ayah outside the available timing segments", () => {
    expect(getVerseKeyAtTime(timestamps, 5)).toBeNull();
    expect(getVerseKeyAtTime(timestamps, Number.NaN)).toBeNull();
  });
});
