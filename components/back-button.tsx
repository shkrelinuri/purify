"use client";

import { usePathname, useRouter } from "next/navigation";

const BACK_PATH_KEY = "purity-back-path";
const BACK_TARGET_KEY = "purity-back-target";

export function recordInternalNavigation(event: MouseEvent, to: string) {
  const isPlainLeftClick =
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey;

  if (!isPlainLeftClick) return false;

  const from = window.location.pathname;
  if (from !== to) {
    sessionStorage.setItem(BACK_PATH_KEY, from);
    sessionStorage.setItem(BACK_TARGET_KEY, to);
  }
  return true;
}

export function BackButton({ fallback = "/" }: { fallback?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  function goBack() {
    const backPath = sessionStorage.getItem(BACK_PATH_KEY);
    const backTarget = sessionStorage.getItem(BACK_TARGET_KEY);
    sessionStorage.removeItem(BACK_PATH_KEY);
    sessionStorage.removeItem(BACK_TARGET_KEY);

    if (
      backTarget === pathname &&
      backPath?.startsWith("/") &&
      !backPath.startsWith("//")
    ) {
      router.push(backPath);
      return;
    }

    router.push(fallback);
  }

  return (
    <button className="back-button" type="button" onClick={goBack}>
      <span aria-hidden="true">←</span> Back
    </button>
  );
}
