"use client";

import { useEffect, useState } from "react";
import {
  MILESTONES,
  formatLocalDate,
  getCheckInDay,
  getDangerTimeSlot,
  getStreakDays,
  shiftLocalDate,
} from "@/lib/time";
import { AppData, loadData, saveData } from "@/lib/data/local";
import { milestoneMessages, triggers } from "@/lib/data/seeds";

export default function JourneyPage() {
  const [data, setData] = useState<AppData>(loadData);
  const [reasons, setReasons] = useState(() => data.reasons);
  const [now, setNow] = useState(() => new Date(0));

  useEffect(() => {
    const readyTimer = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(readyTimer);
  }, []);
  useEffect(() => saveData(data), [data]);

  const days = data.currentStart
    ? getStreakDays(now, new Date(data.currentStart))
    : 0;
  const lastCheckInDay = getCheckInDay(now, data.timezone);
  const daysWithCheckins = Array.from({ length: 30 }, (_, index) => {
    const key = shiftLocalDate(lastCheckInDay, index - 29);
    return { key, checked: data.checkins.includes(key), today: index === 29 };
  });
  const topTriggers = triggers
    .map((name) => ({
      name,
      count: data.urgeLogs.filter((urge) => urge.trigger === name).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return (
    <main className="content">
      <h1>Journey</h1>
      <section className="stats-grid">
        <div className="stat">
          <strong>{days}</strong>
          <span>Current streak</span>
        </div>
        <div className="stat">
          <strong>{Math.max(data.bestDays, days)}</strong>
          <span>Best streak</span>
        </div>
        <div className="stat">
          <strong>{data.urgeLogs.length}</strong>
          <span>Urges beaten</span>
        </div>
        <div className="stat">
          <strong>{data.history.length}</strong>
          <span>Fresh starts</span>
        </div>
      </section>
      <section className="card">
        <p className="eyebrow">Last 30 days</p>
        <div className="calendar">
          {daysWithCheckins.map((day) => (
            <span
              key={day.key}
              className={`day-dot ${day.checked ? "checked" : ""} ${day.today ? "today" : ""}`}
              title={day.key}
            >
              {day.checked ? "✓" : ""}
            </span>
          ))}
        </div>
        <p className="soft small">{data.checkins.length} check-ins total</p>
      </section>
      <section className="card">
        <p className="eyebrow">Your danger times</p>
        {data.urgeLogs.length === 0 ? (
          <p className="soft">
            No urges logged yet. This fills up as you become aware of your
            patterns.
          </p>
        ) : (
          ["Morning", "Afternoon", "Evening", "Night"].map((slot) => {
            const count = data.urgeLogs.filter(
              (urge) =>
                getDangerTimeSlot(new Date(urge.createdAt), data.timezone) ===
                slot,
            ).length;
            return (
              <div className="bar-row" key={slot}>
                <span>{slot}</span>
                <div className="bar">
                  <i style={{ width: `${Math.min(100, count * 20)}%` }} />
                </div>
              </div>
            );
          })
        )}
        <p className="eyebrow">Top triggers</p>
        {topTriggers.map((item) => (
          <p className="trigger-row" key={item.name}>
            <span>{item.name}</span>
            <strong>{item.count}</strong>
          </p>
        ))}
      </section>
      <section className="card">
        <p className="eyebrow">Why I&apos;m doing this</p>
        <textarea
          className="text-area"
          value={reasons}
          onChange={(event) => setReasons(event.target.value)}
        />
        <button
          className="secondary-button"
          type="button"
          onClick={() => setData((current) => ({ ...current, reasons }))}
        >
          Save
        </button>
      </section>
      <section className="card">
        <p className="eyebrow">Milestones</p>
        {MILESTONES.map((day) => (
          <div
            className={`milestone ${days >= day ? "reached" : ""}`}
            key={day}
          >
            <strong>{day}</strong>
            <span>{milestoneMessages[day]}</span>
          </div>
        ))}
      </section>
      <section className="card">
        <p className="eyebrow">Streak history</p>
        {data.history.length === 0 ? (
          <p className="soft">Past streaks will appear after a fresh start.</p>
        ) : (
          data.history.map((item) => (
            <p key={item.id}>
              <strong>{item.days} days</strong>
              <br />
              <span className="soft small">
                {formatLocalDate(new Date(item.startedAt), data.timezone)} –{" "}
                {formatLocalDate(new Date(item.endedAt), data.timezone)}
              </span>
            </p>
          ))
        )}
      </section>
    </main>
  );
}
