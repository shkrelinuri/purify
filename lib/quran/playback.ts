export type VerseAudioTimestamp = {
  verseKey: string;
  timestampFrom: number;
  timestampTo: number;
};

export function getVerseKeyAtTime(
  timestamps: readonly VerseAudioTimestamp[],
  currentTimeSeconds: number,
) {
  const currentTimeMs = currentTimeSeconds * 1000;
  const timestamp = timestamps.find(
    ({ timestampFrom, timestampTo }) =>
      Number.isFinite(timestampFrom) &&
      Number.isFinite(timestampTo) &&
      timestampFrom <= currentTimeMs &&
      currentTimeMs < timestampTo,
  );
  return timestamp?.verseKey ?? null;
}
