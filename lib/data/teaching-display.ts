import type { Teaching } from "./seeds";

export function getVisibleTeachings(
  items: readonly Teaching[],
  environment: string,
): Teaching[] {
  return items.filter(
    (item) =>
      item.status === "approved" ||
      (environment !== "production" && item.status === "needs_review"),
  );
}
