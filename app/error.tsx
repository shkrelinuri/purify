"use client";

import { useEffect, useState } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const [message, setMessage] = useState(error.message);

  useEffect(() => {
    // Avoid reporting the same error repeatedly in dev
    if (process.env.NODE_ENV === "development") return;
    void fetch("/api/_log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: error.message, stack: error.stack }),
    }).catch(() => {
      // Ignore logging failures
    });
  }, [error.message, error.stack]);

  return (
    <main className="content info-page">
      <h1>Something went wrong</h1>
      <p className="soft">{message}</p>
      <button
        className="primary-button"
        type="button"
        onClick={() => {
          setMessage(error.message);
          reset();
        }}
      >
        Try again
      </button>
      <p className="soft small" role="status">
        If this keeps happening, try refreshing the page or contact support.
      </p>
    </main>
  );
}