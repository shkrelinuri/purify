"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { AppData, loadData, saveData } from "@/lib/data/local";
import { requestBrowserNotificationPermission } from "@/lib/notifications";
import { recordInternalNavigation } from "@/components/back-button";

export default function SettingsPage() {
  const [data, setData] = useState<AppData>(loadData);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >("unsupported");
  const [permissionMessage, setPermissionMessage] = useState("");

  useEffect(() => {
    saveData(data);
    if (data.theme === "system") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.dataset.theme = data.theme;
    }
  }, [data]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if ("Notification" in window) {
        setNotificationPermission(Notification.permission);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function enableNotifications() {
    try {
      const permission = await requestBrowserNotificationPermission();
      setNotificationPermission(permission);
      setPermissionMessage(
        permission === "unsupported"
          ? "This browser does not support web notifications. You can still use the app without them."
          : permission === "granted"
            ? "Browser permission is on. Scheduled reminders are not connected in this preview yet."
            : permission === "denied"
              ? "Notifications are blocked by your browser. Change this in the browser or device site settings."
              : "No permission was granted. You can decide later.",
      );
    } catch {
      setPermissionMessage(
        "The browser could not complete the permission request. Check your browser settings and try again.",
      );
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "purity-data.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main className="content">
      <h1>Settings</h1>
      <section className="card">
        <p className="eyebrow">Theme</p>
        <div className="chips">
          {(["system", "light", "dark"] as const).map((theme) => (
            <button
              key={theme}
              className={`chip ${data.theme === theme ? "selected" : ""}`}
              type="button"
              onClick={() => setData((current) => ({ ...current, theme }))}
            >
              {theme}
            </button>
          ))}
        </div>
      </section>
      <section className="card">
        <p className="eyebrow">Language</p>
        <p className="soft small">
          English is available now. Albanian is coming soon.
        </p>
        <div className="chips">
          <button className="chip selected" type="button" disabled>
            English
          </button>
          <button className="chip" type="button" disabled>
            Shqip (coming soon)
          </button>
        </div>
      </section>
      <section className="card">
        <p className="eyebrow">Notifications</p>
        <p className="soft small">
          Permission:{" "}
          {notificationPermission === "unsupported"
            ? "not available in this browser"
            : notificationPermission}
        </p>
        <button
          className="secondary-button permission-button"
          type="button"
          onClick={enableNotifications}
          disabled={notificationPermission === "granted"}
        >
          {notificationPermission === "granted"
            ? "Browser notifications enabled"
            : "Enable browser notifications"}
        </button>
        {permissionMessage && (
          <p className="small permission-message" role="status">
            {permissionMessage}
          </p>
        )}
        {[
          ["morningOn", "Morning", "morningTime", "08:00"],
          ["eveningOn", "Evening", "eveningTime", "20:30"],
          ["lateNightOn", "Late night", "lateNightTime", "23:00"],
        ].map(([enabledKey, label, timeKey, defaultTime]) => (
          <div className="setting-row" key={enabledKey}>
            <label>
              <input
                type="checkbox"
                checked={
                  data.notificationSettings[
                    enabledKey as keyof typeof data.notificationSettings
                  ] as boolean
                }
                onChange={(event) =>
                  setData((current) => ({
                    ...current,
                    notificationSettings: {
                      ...current.notificationSettings,
                      [enabledKey]: event.target.checked,
                    },
                  }))
                }
              />
              <span>{label}</span>
            </label>
            <input
              className="time-input"
              type="time"
              value={
                (data.notificationSettings[
                  timeKey as keyof typeof data.notificationSettings
                ] as string) || defaultTime
              }
              onChange={(event) =>
                setData((current) => ({
                  ...current,
                  notificationSettings: {
                    ...current.notificationSettings,
                    [timeKey]: event.target.value,
                  },
                }))
              }
            />
          </div>
        ))}
      </section>
      <section className="card">
        <p className="eyebrow">Privacy and storage</p>
        <p className="soft small">
          Progress is stored in this browser. No advertising or analytics
          cookies are used in this preview.
        </p>
        <button
          className="text-button"
          type="button"
          onClick={() =>
            window.dispatchEvent(new Event("purity:show-storage-notice"))
          }
        >
          Review storage notice
        </button>
      </section>
      <section className="card">
        <p className="eyebrow">Account</p>
        <p className="soft">Secure my progress</p>
        <button className="secondary-button" type="button" onClick={exportData}>
          Export my data
        </button>
      </section>
      <section className="card">
        <p className="eyebrow">About</p>
        <LinkButton href="/privacy">Privacy Policy</LinkButton>
        <LinkButton href="/terms">Terms</LinkButton>
        <LinkButton href="/about">About</LinkButton>
        <a className="text-link" href="mailto:hello@purity.app">
          Contact
        </a>
      </section>
    </main>
  );
}

function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      className="text-link"
      href={href}
      onClick={(event) => recordInternalNavigation(event.nativeEvent, href)}
    >
      {children}
    </Link>
  );
}
