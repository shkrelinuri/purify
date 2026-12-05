"use client";

import { useEffect, useState } from "react";
import { loadData, saveData } from "@/lib/data/local";

const STORAGE_NOTICE_KEY = "purity-storage-notice-dismissed";

export function StorageNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedDismissal =
        localStorage.getItem(STORAGE_NOTICE_KEY) === "true";
      const legacyDismissal = loadData().cookieNoticeDismissed;
      if (legacyDismissal && !storedDismissal) {
        localStorage.setItem(STORAGE_NOTICE_KEY, "true");
      }
      setVisible(!storedDismissal && !legacyDismissal);
    }, 0);
    const showNotice = () => setVisible(true);
    window.addEventListener("purity:show-storage-notice", showNotice);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("purity:show-storage-notice", showNotice);
    };
  }, []);

  function dismiss() {
    const data = loadData();
    localStorage.setItem(STORAGE_NOTICE_KEY, "true");
    saveData({ ...data, cookieNoticeDismissed: true });
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside className="storage-notice" aria-label="Privacy and storage notice">
      <p>
        Purity saves your progress in this browser using local storage. This
        version does not use advertising or analytics cookies.
      </p>
      <button className="secondary-button" type="button" onClick={dismiss}>
        Got it
      </button>
    </aside>
  );
}
