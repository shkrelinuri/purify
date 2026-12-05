"use client";

import { useEffect } from "react";
import {
  getSyncState,
  recordSyncError,
  synchronizeOfflineQuran,
} from "@/lib/quran/offline";

const SYNC_CHECK_INTERVAL = 6 * 60 * 60 * 1000;

export function QuranSyncManager() {
  useEffect(() => {
    let active = true;
    let checking = false;

    const syncIfDue = async () => {
      if (!navigator.onLine || checking) return;
      checking = true;
      try {
        const { syncToken, syncedAt } = await getSyncState();
        const due =
          syncToken !== null &&
          (syncedAt === null ||
            Date.now() - syncedAt >= 6 * 24 * 60 * 60 * 1000);
        if (active && due) {
          await synchronizeOfflineQuran();
          if (active) {
            window.dispatchEvent(new Event("purity:quran-sync-success"));
          }
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Offline Quran text could not be refreshed.";
        console.error("Background Quran text sync failed", error);
        try {
          await recordSyncError(message);
        } catch (storageError) {
          console.error("Could not save Quran sync status", storageError);
        }
        if (active) {
          window.dispatchEvent(
            new CustomEvent("purity:quran-sync-error", { detail: message }),
          );
        }
      } finally {
        checking = false;
      }
    };

    void syncIfDue();
    const interval = window.setInterval(syncIfDue, SYNC_CHECK_INTERVAL);
    window.addEventListener("online", syncIfDue);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("online", syncIfDue);
    };
  }, []);

  return null;
}
