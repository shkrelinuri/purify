import { getSupabase } from "@/lib/supabase/client";
import { AppData, loadData, saveData } from "./local";
import { loadSupabaseData, saveSupabaseData } from "./supabase";

export interface PurityDataAdapter {
  load(): AppData;
  save(data: AppData): void;
  exportData(): AppData;
}

export const dataAdapter: PurityDataAdapter = {
  load: loadData,
  save: saveData,
  exportData: loadData,
};

export function isCloudConfigured() {
  return getSupabase() !== null;
}

/**
 * Load user data, preferring Supabase when a client is configured and a
 * session exists, falling back to localStorage.
 */
export async function loadHybridData(): Promise<AppData> {
  const supabaseData = await loadSupabaseData();
  if (supabaseData) return supabaseData;
  return loadData();
}

/**
 * Save user data to localStorage immediately, and to Supabase in the
 * background when a client is configured and a session exists.
 */
export async function saveHybridData(data: AppData): Promise<void> {
  saveData(data);
  void saveSupabaseData(data);
}

/**
 * Export the current app data as a JSON-serializable object.
 */
export function exportHybridData(): AppData {
  return loadData();
}
