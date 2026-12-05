"use client";

import { useEffect, useState } from "react";
import {
  challenges,
  milestoneMessages,
  teachings,
  triggers,
} from "@/lib/data/seeds";
import { getVisibleTeachings } from "@/lib/data/teaching-display";
import { AppData, loadData, saveData } from "@/lib/data/local";
import { requestBrowserNotificationPermission } from "@/lib/notifications";
import {
  formatLocalDate,
  getCheckInDay,
  getLiveDuration,
  getMilestoneProgress,
  getStreakDays,
  isEveningCheckInAvailable,
  isIntentionAvailable,
  isLateNight,
} from "@/lib/time";

function getDailyIndex(date: Date, timeZone: string, count: number) {
  const [year, month, day] = formatLocalDate(date, timeZone)
    .split("-")
    .map(Number);
  const epoch = Date.UTC(year, month - 1, day);
  return Math.floor(epoch / 86_400_000) % count;
}

export default function Home() {
  const [data, setData] = useState<AppData>(loadData);
  const [now, setNow] = useState(() => new Date(0));
  const [struggling, setStruggling] = useState(false);
  const [slipping, setSlipping] = useState(false);
  const [trigger, setTrigger] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const readyTimer = window.setTimeout(() => setNow(new Date()), 0);
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearTimeout(readyTimer);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => saveData(data), [data]);

  useEffect(() => {
    if (data.theme === "system") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.dataset.theme = data.theme;
    }
  }, [data.theme]);

  const start = data.currentStart ? new Date(data.currentStart) : now;
  const days = data.currentStart ? getStreakDays(now, start) : 0;
  const live = getLiveDuration(now, start);
  const progress = getMilestoneProgress(days);
  const checkInDay = getCheckInDay(now, data.timezone);
  const visibleTeachings = getVisibleTeachings(teachings, process.env.NODE_ENV);
  const teaching =
    visibleTeachings.length > 0
      ? visibleTeachings[
          getDailyIndex(now, data.timezone, visibleTeachings.length)
        ]
      : null;
  const challengeIndex = getDailyIndex(now, data.timezone, challenges.length);
  const challengeCompletionKey = `${checkInDay}:${challengeIndex}`;
  const challengeCompleted = data.challengeCompletions.includes(
    challengeCompletionKey,
  );

  const milestoneMessage = milestoneMessageForDays(days);

  function update(patch: Partial<AppData>) {
    setData((current) => ({ ...current, ...patch }));
  }

  function closeStruggling() {
    setStruggling(false);
    setTrigger(null);
  }

  if (!data.onboardingDone) {
    return (
      <Onboarding
        onComplete={(patch) => update({ ...patch, onboardingDone: true })}
      />
    );
  }

  return (
    <main className="content">
      {isLateNight(now, data.timezone) && (
        <section className="banner">
          It&apos;s late. Put the phone in another room and sleep.
        </section>
      )}

      <section className="hero" aria-label="Current streak">
        <div className="streak-ring" aria-label={`${days} day streak`}>
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <circle className="ring-track" cx="120" cy="120" r="105" />
            <circle
              className="ring-progress"
              cx="120"
              cy="120"
              r="105"
              style={{ strokeDashoffset: 660 - 660 * progress.progress }}
            />
          </svg>
          <div className="ring-copy">
            <strong>{days}</strong>
            <span>days clean</span>
          </div>
        </div>
        <p className="live-time" aria-live="polite">
          {String(live.hours).padStart(2, "0")}h{" "}
          {String(live.minutes).padStart(2, "0")}m{" "}
          {String(live.seconds).padStart(2, "0")}s
        </p>
        <p className="soft">
          Next milestone: {progress.next} days · {progress.toGo} to go
        </p>
      </section>

      <button
        className="primary-button"
        type="button"
        onClick={() => {
          setTrigger(null);
          setStruggling(true);
        }}
      >
        I&apos;m struggling right now
      </button>

      <section className="card">
        <p className="eyebrow">My if-then plan</p>
        <p className="soft small">
          Decide now what you&apos;ll do when a familiar urge or trigger shows
          up.
        </p>
        <textarea
          className="text-area plan-input"
          value={data.urgePlan}
          onChange={(event) => update({ urgePlan: event.target.value })}
          placeholder="If I feel an urge, I will put my phone down and leave the room."
          aria-label="My plan for an urge"
        />
        <p className="small soft">Saved only in this browser.</p>
      </section>

      <section className="card">
        {isIntentionAvailable(now, data.timezone) && (
          <>
            <p className="eyebrow">Today&apos;s intention</p>
            {data.intentions.includes(checkInDay) ? (
              <p className="confirm">
                Intention made. Come back after 8pm to check in.
              </p>
            ) : (
              <button
                className="text-button"
                type="button"
                onClick={() =>
                  setData((current) => ({
                    ...current,
                    intentions: current.intentions.includes(checkInDay)
                      ? current.intentions
                      : [...current.intentions, checkInDay],
                  }))
                }
              >
                Today, for Allah, I will guard my eyes.
              </button>
            )}
          </>
        )}
        {isEveningCheckInAvailable(now, data.timezone) && (
          <>
            <p className="eyebrow">Tonight&apos;s check-in</p>
            {data.checkins.includes(checkInDay) ? (
              <p className="confirm">Alhamdulillah. Check-in complete.</p>
            ) : (
              <button
                className="text-button"
                type="button"
                onClick={() =>
                  setData((current) => ({
                    ...current,
                    checkins: current.checkins.includes(checkInDay)
                      ? current.checkins
                      : [...current.checkins, checkInDay],
                  }))
                }
              >
                Alhamdulillah, I stayed strong today
              </button>
            )}
            <p className="soft small">
              If you didn&apos;t, be honest and use &apos;I slipped&apos;.
            </p>
          </>
        )}
      </section>

      <section className="card">
        <p className="eyebrow">Today&apos;s challenge</p>
        <p>{challenges[challengeIndex]}</p>
        <button
          className="secondary-button"
          type="button"
          disabled={challengeCompleted}
          onClick={() =>
            setData((current) => ({
              ...current,
              challengeCompletions: current.challengeCompletions.includes(
                challengeCompletionKey,
              )
                ? current.challengeCompletions
                : [...current.challengeCompletions, challengeCompletionKey],
            }))
          }
        >
          {challengeCompleted ? "Completed" : "Mark as done"}
        </button>
      </section>

      <section className="card">
        <p className="eyebrow">What you&apos;re gaining · Day {days}</p>
        <p>{milestoneMessage}</p>
      </section>

      <section className="card teaching">
        <p className="eyebrow">Today&apos;s reminder</p>
        {teaching ? (
          <>
            {teaching.type === "quran" ? (
              <p className="reference">Meaning of {teaching.reference}</p>
            ) : (
              <p className="reference">{teaching.reference}</p>
            )}
            <p>{teaching.text_en}</p>
          </>
        ) : (
          <p className="soft">
            No approved reminder is available yet. Check back later.
          </p>
        )}
      </section>

      <button
        className="slip-link"
        type="button"
        onClick={() => setSlipping(true)}
      >
        I slipped
      </button>

      {struggling && (
        <StrugglingFlow
          reasons={data.reasons}
          plan={data.urgePlan}
          days={days}
          trigger={trigger}
          onTrigger={setTrigger}
          onClose={closeStruggling}
          onPassed={() => {
            setData((current) => ({
              ...current,
              urgeLogs: [
                {
                  id: crypto.randomUUID(),
                  createdAt: new Date().toISOString(),
                  trigger,
                },
                ...current.urgeLogs,
              ],
            }));
            closeStruggling();
            const encouragement = visibleTeachings.find(
              (item) =>
                item.reference === "Sahih al-Bukhari 6491, Sahih Muslim 131",
            );
            setToast(
              encouragement
                ? `${encouragement.reference}: ${encouragement.text_en}`
                : "The urge passed. It is recorded as a victory.",
            );
          }}
        />
      )}

      {slipping && (
        <SlipFlow
          onCancel={() => setSlipping(false)}
          onReset={() => {
            const reset = new Date();
            const elapsed = data.currentStart
              ? getStreakDays(reset, new Date(data.currentStart))
              : 0;
            update({
              history: [
                ...data.history,
                {
                  id: crypto.randomUUID(),
                  startedAt: data.currentStart ?? reset.toISOString(),
                  endedAt: reset.toISOString(),
                  days: elapsed,
                },
              ],
              bestDays: Math.max(data.bestDays, elapsed),
              currentStart: reset.toISOString(),
            });
            setSlipping(false);
          }}
        />
      )}
      {toast && (
        <div
          className="toast"
          role="status"
          onAnimationEnd={() => setToast("")}
        >
          {toast}
        </div>
      )}
    </main>
  );
}

function milestoneMessageForDays(days: number) {
  if (milestoneMessages[days]) return milestoneMessages[days];
  const benefits = [
    "Your time is yours again.",
    "Every urge you ride out without acting makes the next one a little easier.",
    "No more hiding, no more guilt afterwards.",
    "Prayer often feels more present when you're not carrying this.",
    "Many people find they sleep better once late-night scrolling stops.",
  ];
  return benefits[days % benefits.length];
}

function Onboarding({
  onComplete,
}: {
  onComplete: (patch: Partial<AppData>) => void;
}) {
  const [step, setStep] = useState(0);
  const [reasons, setReasons] = useState("");
  const [sinceDate, setSinceDate] = useState("");
  const [useDate, setUseDate] = useState(false);
  const [todayDate, setTodayDate] = useState("");
  const [dateError, setDateError] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");
  const [pendingStart, setPendingStart] = useState<Partial<AppData> | null>(
    null,
  );

  useEffect(() => {
    const updateToday = () => setTodayDate(formatLocalDate(new Date()));
    updateToday();
    const timer = window.setInterval(updateToday, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  function continueToNotifications(patch: Partial<AppData>) {
    setPendingStart(patch);
    setStep(3);
  }

  function beginFromDate() {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const now = new Date();
    if (!sinceDate || sinceDate > formatLocalDate(now, timezone)) {
      setDateError("Choose today or an earlier date.");
      return;
    }

    const startDate = new Date(`${sinceDate}T00:00:00`);
    if (
      Number.isNaN(startDate.getTime()) ||
      formatLocalDate(startDate, timezone) !== sinceDate
    ) {
      setDateError("Choose a valid start date.");
      return;
    }

    setDateError("");
    continueToNotifications({
      reasons,
      timezone,
      currentStart: startDate.toISOString(),
      bestDays: getStreakDays(now, startDate),
    });
  }

  async function enableNotifications() {
    if (!pendingStart) return;
    try {
      const permission = await requestBrowserNotificationPermission();
      if (permission === "unsupported") {
        setNotificationMessage(
          "This browser does not support web notifications. You can continue without them.",
        );
        return;
      }
      if (permission === "granted") {
        onComplete(pendingStart);
        return;
      }
      setNotificationMessage(
        permission === "denied"
          ? "Notifications are blocked by your browser. You can change this in your browser or device settings."
          : "No permission was granted. You can skip this for now.",
      );
    } catch (error) {
      console.error("Could not request notification permission", error);
      setNotificationMessage(
        "The browser could not complete the permission request. You can skip this and try again in Settings.",
      );
    }
  }

  if (step === 0) {
    return (
      <main className="onboarding">
        <h1>Welcome to Purity</h1>
        <p>Purify your heart, one step a day.</p>
        <section className="card">
          Everything is private. No one can see your data.
        </section>
        <button
          className="primary-button"
          type="button"
          onClick={() => setStep(1)}
        >
          Continue
        </button>
      </main>
    );
  }

  if (step === 1) {
    return (
      <main className="onboarding">
        <button
          className="back-button"
          type="button"
          onClick={() => setStep(0)}
        >
          <span aria-hidden="true">←</span> Back
        </button>
        <h1>Why are you quitting?</h1>
        <textarea
          className="text-area"
          value={reasons}
          onChange={(event) => setReasons(event.target.value)}
          placeholder="Optional: your reasons"
        />
        <button
          className="primary-button"
          type="button"
          onClick={() => setStep(2)}
        >
          Continue
        </button>
      </main>
    );
  }

  if (step === 2) {
    return (
      <main className="onboarding">
        <button
          className="back-button"
          type="button"
          onClick={() => setStep(1)}
        >
          <span aria-hidden="true">←</span> Back
        </button>
        <h1>When will you begin?</h1>
        <button
          className="text-button"
          type="button"
          onClick={() => {
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            continueToNotifications({
              reasons,
              timezone,
              currentStart: new Date().toISOString(),
              bestDays: 0,
            });
          }}
        >
          Start now
        </button>
        <div className="date-choice">
          <label>
            <input
              type="checkbox"
              checked={useDate}
              onChange={(event) => {
                setUseDate(event.target.checked);
                setDateError("");
                if (event.target.checked)
                  setSinceDate(formatLocalDate(new Date()));
              }}
            />{" "}
            I&apos;ve been clean since
          </label>
          {useDate && (
            <input
              className="date-input"
              type="date"
              aria-label="Start date"
              max={todayDate || undefined}
              value={sinceDate}
              onChange={(event) => {
                const nextDate = event.target.value;
                setSinceDate(nextDate);
                setDateError(
                  nextDate >
                    formatLocalDate(
                      new Date(),
                      Intl.DateTimeFormat().resolvedOptions().timeZone,
                    )
                    ? "Choose today or an earlier date."
                    : "",
                );
              }}
            />
          )}
        </div>
        {dateError && (
          <p className="soft" role="alert">
            {dateError}
          </p>
        )}
        {useDate && (
          <button
            className="primary-button"
            type="button"
            onClick={beginFromDate}
            disabled={!sinceDate || (todayDate !== "" && sinceDate > todayDate)}
          >
            Begin
          </button>
        )}
      </main>
    );
  }

  return (
    <main className="onboarding">
      <button
        className="back-button"
        type="button"
        onClick={() => {
          setNotificationMessage("");
          setStep(2);
        }}
      >
        <span aria-hidden="true">←</span> Back
      </button>
      <h1>Would you like reminders?</h1>
      <p>
        Choose whether Purity may show discreet morning and evening reminders.
        They will not mention the reason you use the app.
      </p>
      <section className="card">
        <p>Morning: &quot;Your reminder for today is ready.&quot;</p>
        <p>Evening: &quot;Time for tonight&apos;s check-in.&quot;</p>
        Scheduled reminders are not connected in this preview yet. You can skip
        this step and change browser permission later in Settings.
      </section>
      {notificationMessage && (
        <p className="soft" role="status">
          {notificationMessage}
        </p>
      )}
      <button
        className="primary-button"
        type="button"
        onClick={enableNotifications}
      >
        Enable browser notifications
      </button>
      <button
        className="text-button"
        type="button"
        onClick={() => pendingStart && onComplete(pendingStart)}
      >
        Skip for now
      </button>
    </main>
  );
}

function StrugglingFlow({
  reasons,
  plan,
  days,
  trigger,
  onTrigger,
  onClose,
  onPassed,
}: {
  reasons: string;
  plan: string;
  days: number;
  trigger: string | null;
  onTrigger: (value: string) => void;
  onClose: () => void;
  onPassed: () => void;
}) {
  const [tasbih, setTasbih] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(600);
  const [delayStarted, setDelayStarted] = useState(false);
  const stages = ["SubhānAllāh", "Alhamdulillāh", "Allāhu Akbar"];
  const stageIndex = Math.min(2, Math.floor(tasbih / 33));
  const stageCount = tasbih % 33;

  useEffect(() => {
    if (!delayStarted || secondsRemaining === 0) return;
    const timer = window.setInterval(
      () => setSecondsRemaining((remaining) => Math.max(0, remaining - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [delayStarted, secondsRemaining]);

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  return (
    <main
      className="full-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Pause and reset"
    >
      <button
        className="close-button"
        type="button"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>
      <h1>Pause. You don&apos;t have to act on this.</h1>
      <p>
        Urges pass like waves. Stay where you are and let this one move through.
      </p>
      {reasons && (
        <section className="card">
          <p className="eyebrow">Your reasons</p>
          <p>{reasons}</p>
        </section>
      )}
      {plan && (
        <section className="card">
          <p className="eyebrow">Your plan</p>
          <p>{plan}</p>
        </section>
      )}
      <section className="card">
        <p className="eyebrow">Your streak</p>
        <p>
          You have {days} days clean. Don&apos;t trade them for a few minutes
          you&apos;ll regret.
        </p>
      </section>
      {/* TODO: Add both English dua meanings only from a verified, attributed source. */}
      <section className="card arabic">
        <p>أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ</p>
        <p className="transliteration">
          A&apos;ūdhu billāhi min ash-shayṭān ir-rajīm
        </p>
      </section>
      <section className="card">
        <p className="eyebrow">Right now</p>
        <p>
          Leave the room · Make wudu · Pray two rak&apos;ahs · 20 push-ups · A
          fast walk · Text a friend · Put the phone in another room
        </p>
      </section>
      <section className="card breathing-card">
        <p className="eyebrow">One-minute breathing</p>
        <div className="breathing-circle" aria-label="Breathing guide">
          <span>In 4</span>
        </div>
        <p className="soft small">In for 4 · Hold for 4 · Out for 6</p>
      </section>
      <section className="card delay-card">
        <p className="eyebrow">Give the urge time to pass</p>
        <p className="delay-time" aria-live="polite">
          {delayStarted
            ? secondsRemaining === 0
              ? "Pause complete"
              : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
            : "10 minutes"}
        </p>
        {!delayStarted && (
          <button
            className="secondary-button"
            type="button"
            onClick={() => setDelayStarted(true)}
          >
            Start a 10-minute pause
          </button>
        )}
        {delayStarted && secondsRemaining === 0 && (
          <p className="soft">
            You made space before choosing what to do next.
          </p>
        )}
      </section>
      <p className="soft">
        You&apos;ve already paused. Focus on the next small choice, not the
        whole journey.
      </p>
      <section className="card">
        <p className="eyebrow">Tasbih</p>
        <button
          className="tasbih"
          type="button"
          onClick={() => setTasbih((count) => (count >= 99 ? 0 : count + 1))}
        >
          <strong>{stageCount}</strong>
          <span>{stages[stageIndex]}</span>
        </button>
        <button
          className="secondary-button"
          type="button"
          onClick={() => setTasbih(0)}
        >
          Reset
        </button>
      </section>
      <section>
        <p className="eyebrow">What set this off?</p>
        <div className="chips">
          {triggers.map((item) => (
            <button
              key={item}
              className={`chip ${trigger === item ? "selected" : ""}`}
              type="button"
              onClick={() => onTrigger(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>
      <section className="card arabic">
        <p>
          اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ
          وَالْغِنَى
        </p>
        <p className="transliteration">
          Allāhumma innī as-aluka al-hudā wa-t-tuqā wa-l-‘afāfa wa-l-ghinā
        </p>
        <p className="reference">Sahih Muslim 2721</p>
      </section>
      <button className="primary-button" type="button" onClick={onPassed}>
        The urge passed. I&apos;m okay now.
      </button>
    </main>
  );
}

function SlipFlow({
  onCancel,
  onReset,
}: {
  onCancel: () => void;
  onReset: () => void;
}) {
  return (
    <main
      className="full-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Slip support"
    >
      <h1>You slipped. You&apos;re not finished.</h1>
      <section className="card">
        <p className="eyebrow">Meaning of Qur&apos;an 39:53</p>
        <p>Do not lose hope in Allah&apos;s mercy. Allah forgives all sins.</p>
      </section>
      <section className="card">
        <p className="eyebrow">Jami&apos; at-Tirmidhi 1987</p>
        <p>Follow a bad deed with a good deed, and it will erase it.</p>
      </section>
      <p>Make wudu. Pray. Ask forgiveness. Start again.</p>
      <button className="primary-button" type="button" onClick={onReset}>
        Reset and start again
      </button>
      <button className="text-button" type="button" onClick={onCancel}>
        Go back
      </button>
    </main>
  );
}
