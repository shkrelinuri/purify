export type AppData = {
  onboardingDone: boolean;
  timezone: string;
  reasons: string;
  currentStart: string | null;
  bestDays: number;
  intentions: string[];
  checkins: string[];
  urgeLogs: { id: string; createdAt: string; trigger: string | null }[];
  history: { id: string; startedAt: string; endedAt: string; days: number }[];
  challengeCompletions: string[];
  theme: "system" | "light" | "dark";
  locale: "en" | "sq";
  cookieNoticeDismissed: boolean;
  urgePlan: string;
  notificationSettings: {
    morningOn: boolean;
    morningTime: string;
    eveningOn: boolean;
    eveningTime: string;
    lateNightOn: boolean;
    lateNightTime: string;
  };
};

export const STORAGE_KEY = "purity-local-v1";

export const defaultData: AppData = {
  onboardingDone: false,
  timezone: "UTC",
  reasons: "",
  currentStart: null,
  bestDays: 0,
  intentions: [],
  checkins: [],
  urgeLogs: [],
  history: [],
  challengeCompletions: [],
  theme: "system",
  locale: "en",
  cookieNoticeDismissed: false,
  urgePlan: "",
  notificationSettings: {
    morningOn: true,
    morningTime: "08:00",
    eveningOn: true,
    eveningTime: "20:30",
    lateNightOn: false,
    lateNightTime: "23:00",
  },
};

export function loadData(): AppData {
  if (typeof window === "undefined") return defaultData;
  try {
    return {
      ...defaultData,
      ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}"),
    };
  } catch {
    return defaultData;
  }
}

export function saveData(data: AppData) {
  if (typeof window !== "undefined")
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
