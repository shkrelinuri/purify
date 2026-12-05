"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      void navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          Promise.all(
            registrations.map((registration) => registration.unregister()),
          ),
        )
        .catch((error: unknown) =>
          console.error("Service worker cleanup failed in development", error),
        );
      return;
    }

    void navigator.serviceWorker
      .register("/sw.js")
      .catch((error: unknown) =>
        console.error("Service worker registration failed", error),
      );
  }, []);
  return null;
}
