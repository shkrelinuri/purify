"use client";

import { getSupabase } from "@/lib/supabase/client";
import type { AppData } from "./local";
import { defaultData } from "./local";

const TABLE_TIMEOUT_MS = 8_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error("Supabase request timed out")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function toAppData(rows: {
  profile?: Record<string, unknown> | null;
  streak?: Record<string, unknown> | null;
  history?: Record<string, unknown>[] | null;
  intentions?: Record<string, unknown>[] | null;
  checkins?: Record<string, unknown>[] | null;
  challengeCompletions?: Record<string, unknown>[] | null;
  urgeLogs?: Record<string, unknown>[] | null;
  notificationSettings?: Record<string, unknown> | null;
}): AppData {
  const profile = (rows.profile ?? {}) as Record<string, unknown>;
  const streak = (rows.streak ?? {}) as Record<string, unknown>;
  const notificationSettings = (rows.notificationSettings ?? {}) as Record<
    string,
    unknown
  >;

  return {
    onboardingDone: Boolean(
      (profile.onboarding_done as boolean | undefined) ??
        defaultData.onboardingDone
    ),
    timezone: (profile.timezone as string | undefined) ?? defaultData.timezone,
    reasons: (profile.reasons as string | undefined) ?? defaultData.reasons,
    currentStart:
      (streak.current_start as string | undefined) ?? defaultData.currentStart,
    bestDays: Number(
      (streak.best_days as number | undefined) ?? defaultData.bestDays
    ),
    intentions: ((rows.intentions ?? []) as Record<string, unknown>[]).map(
      (item) => (item.day as string | undefined) ?? ""
    ),
    checkins: ((rows.checkins ?? []) as Record<string, unknown>[]).map(
      (item) => (item.day as string | undefined) ?? ""
    ),
    urgeLogs: ((rows.urgeLogs ?? []) as Record<string, unknown>[]).map(
      (item) => ({
        id: (item.id as string | undefined) ?? crypto.randomUUID(),
        createdAt:
          (item.created_at as string | undefined) ?? new Date().toISOString(),
        trigger: (item.trigger as string | null) ?? null,
      })
    ),
    history: ((rows.history ?? []) as Record<string, unknown>[]).map(
      (item) => ({
        id: (item.id as string | undefined) ?? crypto.randomUUID(),
        startedAt:
          (item.started_at as string | undefined) ?? new Date().toISOString(),
        endedAt:
          (item.ended_at as string | undefined) ?? new Date().toISOString(),
        days: Number((item.days as number | undefined) ?? 0),
      })
    ),
    challengeCompletions: (
      (rows.challengeCompletions ?? []) as Record<string, unknown>[]
    ).map((item) => `${item.day}:${item.challenge_id}`),
    theme: (profile.theme as AppData["theme"] | undefined) ?? defaultData.theme,
    locale: (profile.locale as AppData["locale"] | undefined) ??
      defaultData.locale,
    cookieNoticeDismissed: false,
    urgePlan: "",
    notificationSettings: {
      morningOn: Boolean(
        (notificationSettings.morning_on as boolean | undefined) ??
          defaultData.notificationSettings.morningOn
      ),
      morningTime:
        (notificationSettings.morning_time as
          | string
          | undefined) ?? defaultData.notificationSettings.morningTime,
      eveningOn: Boolean(
        (notificationSettings.evening_on as boolean | undefined) ??
          defaultData.notificationSettings.eveningOn
      ),
      eveningTime:
        (notificationSettings.evening_time as
          | string
          | undefined) ?? defaultData.notificationSettings.eveningTime,
      lateNightOn: Boolean(
        (notificationSettings.latenight_on as boolean | undefined) ??
          defaultData.notificationSettings.lateNightOn
      ),
      lateNightTime:
        (notificationSettings.latenight_time as
          | string
          | undefined) ?? defaultData.notificationSettings.lateNightTime,
    },
  };
}

export async function loadSupabaseData(): Promise<AppData | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const userId = (await supabase.auth.getUser()).data.user?.id;
  if (!userId) return null;

  try {
    const [profile, streak, history, intentions, checkins, challengeCompletions, urgeLogs, notificationSettings] =
      await Promise.all([
        withTimeout(
          Promise.resolve(
            supabase
              .from("profiles")
              .select("*")
              .eq("id", userId)
              .single()
          ),
          TABLE_TIMEOUT_MS
        ),
        withTimeout(
          Promise.resolve(
            supabase.from("streaks").select("*").eq("user_id", userId).single()
          ),
          TABLE_TIMEOUT_MS
        ),
        withTimeout(
          Promise.resolve(
            supabase
              .from("streak_history")
              .select("*")
              .eq("user_id", userId)
              .order("started_at", { ascending: false })
          ),
          TABLE_TIMEOUT_MS
        ),
        withTimeout(
          Promise.resolve(
            supabase.from("intentions").select("*").eq("user_id", userId)
          ),
          TABLE_TIMEOUT_MS
        ),
        withTimeout(
          Promise.resolve(
            supabase.from("checkins").select("*").eq("user_id", userId)
          ),
          TABLE_TIMEOUT_MS
        ),
        withTimeout(
          Promise.resolve(
            supabase
              .from("challenge_completions")
              .select("*")
              .eq("user_id", userId)
          ),
          TABLE_TIMEOUT_MS
        ),
        withTimeout(
          Promise.resolve(
            supabase.from("urge_logs").select("*").eq("user_id", userId)
          ),
          TABLE_TIMEOUT_MS
        ),
        withTimeout(
          Promise.resolve(
            supabase
              .from("notification_settings")
              .select("*")
              .eq("user_id", userId)
              .single()
          ),
          TABLE_TIMEOUT_MS
        ),
      ]);

    return toAppData({
      profile: profile.error ? null : profile.data,
      streak: streak.error ? null : streak.data,
      history: history.error ? [] : history.data,
      intentions: intentions.error ? [] : intentions.data,
      checkins: checkins.error ? [] : checkins.data,
      challengeCompletions: challengeCompletions.error ? [] : challengeCompletions.data,
      urgeLogs: urgeLogs.error ? [] : urgeLogs.data,
      notificationSettings: notificationSettings.error ? null : notificationSettings.data,
    });
  } catch (error) {
    console.error("Failed to load data from Supabase", error);
    return null;
  }
}

export async function saveSupabaseData(data: AppData): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;

  const userId = (await supabase.auth.getUser()).data.user?.id;
  if (!userId) return;

  try {
    await withTimeout(
      Promise.resolve(
        supabase
          .from("profiles")
          .upsert({
            id: userId,
            timezone: data.timezone,
            locale: data.locale,
            theme: data.theme,
            reasons: data.reasons,
            onboarding_done: data.onboardingDone,
          })
      ),
      TABLE_TIMEOUT_MS
    );

    await withTimeout(
      Promise.resolve(
        supabase.from("streaks").upsert({
          user_id: userId,
          current_start: data.currentStart,
          best_days: data.bestDays,
        })
      ),
      TABLE_TIMEOUT_MS
    );

    await withTimeout(
      Promise.resolve(
        supabase.from("notification_settings").upsert({
          user_id: userId,
          morning_on: data.notificationSettings.morningOn,
          morning_time: data.notificationSettings.morningTime,
          evening_on: data.notificationSettings.eveningOn,
          evening_time: data.notificationSettings.eveningTime,
          latenight_on: data.notificationSettings.lateNightOn,
          latenight_time: data.notificationSettings.lateNightTime,
        })
      ),
      TABLE_TIMEOUT_MS
    );
  } catch (error) {
    console.error("Failed to save data to Supabase", error);
  }
}