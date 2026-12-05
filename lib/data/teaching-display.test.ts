import { describe, expect, it } from "vitest";
import { getVisibleTeachings } from "./teaching-display";
import type { Teaching } from "./seeds";

const items: Teaching[] = [
  {
    id: 1,
    type: "quran",
    reference: "Approved",
    text_en: "Approved",
    status: "approved",
    sort_order: 1,
  },
  {
    id: 2,
    type: "hadith",
    reference: "Needs review",
    text_en: "Needs review",
    status: "needs_review",
    sort_order: 2,
  },
  {
    id: 3,
    type: "hadith",
    reference: "Rejected",
    text_en: "Rejected",
    status: "rejected",
    sort_order: 3,
  },
];

describe("visible teachings", () => {
  it("shows only approved teachings in production", () => {
    expect(
      getVisibleTeachings(items, "production").map((item) => item.id),
    ).toEqual([1]);
  });

  it("shows approved and needs-review teachings outside production", () => {
    expect(
      getVisibleTeachings(items, "development").map((item) => item.id),
    ).toEqual([1, 2]);
  });
});
