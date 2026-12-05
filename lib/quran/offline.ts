export type QuranChapter = {
  id: number;
  nameSimple?: string | null;
  nameArabic?: string | null;
  nameComplex?: string | null;
  versesCount?: number | null;
  translatedName?: { name: string } | null;
};

export type QuranVerse = {
  id: number;
  recordType?: string;
  chapterId: number;
  verseNumber: number;
  verseKey: string;
  textUthmani: string;
};

type SyncMutation = {
  type: string;
  recordType: string | null;
  recordKey: string | null;
  data: Record<string, unknown> | null;
};

type SyncPayload = {
  syncToken: string | null;
  snapshot: Record<string, unknown>[] | null;
  mutations: SyncMutation[];
};

const DATABASE_NAME = "purity-quran-content";
const DATABASE_VERSION = 1;
const SYNC_INTERVAL = 6 * 24 * 60 * 60 * 1000;
let activeSync: Promise<{
  syncToken: string | null;
  syncedAt: number | null;
  lastError: string | null;
}> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      const verses = database.createObjectStore("verses", { keyPath: "id" });
      verses.createIndex("chapterId", "chapterId");
      database.createObjectStore("chapters", { keyPath: "id" });
      database.createObjectStore("metadata", { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function readRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function transactionComplete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

export async function getCachedChapters(): Promise<QuranChapter[]> {
  const database = await openDatabase();
  const transaction = database.transaction("chapters", "readonly");
  const chapters = (await readRequest(
    transaction.objectStore("chapters").getAll(),
  )) as QuranChapter[];
  await transactionComplete(transaction);
  database.close();
  return chapters.sort((a, b) => a.id - b.id);
}

export async function getCachedChapter(id: number): Promise<QuranVerse[]> {
  const database = await openDatabase();
  const transaction = database.transaction("verses", "readonly");
  const verses = (await readRequest(
    transaction.objectStore("verses").index("chapterId").getAll(id),
  )) as QuranVerse[];
  await transactionComplete(transaction);
  database.close();
  return verses.sort((a, b) => a.verseNumber - b.verseNumber);
}

export async function getSyncState() {
  const database = await openDatabase();
  const transaction = database.transaction("metadata", "readonly");
  const store = transaction.objectStore("metadata");
  const [token, syncedAt, lastError] = await Promise.all([
    readRequest(store.get("syncToken")),
    readRequest(store.get("syncedAt")),
    readRequest(store.get("lastError")),
  ]);
  await transactionComplete(transaction);
  database.close();
  const tokenRecord = token as { value?: string } | undefined;
  const dateRecord = syncedAt as { value?: number } | undefined;
  const errorRecord = lastError as { value?: string } | undefined;
  return {
    syncToken: tokenRecord?.value ?? null,
    syncedAt: dateRecord?.value ?? null,
    lastError: errorRecord?.value ?? null,
  };
}

export async function isSyncDue() {
  const { syncedAt } = await getSyncState();
  return syncedAt === null || Date.now() - syncedAt >= SYNC_INTERVAL;
}

function isQuranVerse(record: Record<string, unknown>): record is QuranVerse {
  return (
    record.recordType === "verse" &&
    typeof record.id === "number" &&
    typeof record.chapterId === "number" &&
    typeof record.verseNumber === "number" &&
    typeof record.verseKey === "string" &&
    typeof record.textUthmani === "string"
  );
}

function isQuranChapter(
  record: Record<string, unknown>,
): record is QuranChapter {
  return (
    record.recordType === "chapter" &&
    typeof record.id === "number" &&
    (typeof record.nameSimple === "string" || record.nameSimple === null) &&
    (typeof record.nameArabic === "string" || record.nameArabic === null) &&
    (typeof record.versesCount === "number" || record.versesCount === null)
  );
}

export async function applyContentSync(payload: SyncPayload) {
  const database = await openDatabase();
  const transaction = database.transaction(
    ["verses", "chapters", "metadata"],
    "readwrite",
  );
  const verses = transaction.objectStore("verses");
  const chapters = transaction.objectStore("chapters");

  if (payload.snapshot) {
    verses.clear();
    chapters.clear();
    for (const record of payload.snapshot) {
      if (isQuranVerse(record)) verses.put(record);
      if (isQuranChapter(record)) chapters.put(record);
    }
  } else {
    for (const mutation of payload.mutations) {
      if (mutation.type === "RESOURCE_DELETE") {
        verses.clear();
        chapters.clear();
      } else if (
        mutation.type === "ROW_CREATE" ||
        mutation.type === "ROW_UPDATE"
      ) {
        if (mutation.data && isQuranVerse(mutation.data)) {
          verses.put(mutation.data);
        }
        if (mutation.data && isQuranChapter(mutation.data)) {
          chapters.put(mutation.data);
        }
      } else if (mutation.type === "ROW_DELETE" && mutation.recordKey) {
        const key = Number(mutation.recordKey);
        if (mutation.recordType === "verse") verses.delete(key);
        if (mutation.recordType === "chapter") chapters.delete(key);
      }
    }
  }

  const metadata = transaction.objectStore("metadata");
  if (payload.syncToken)
    metadata.put({ key: "syncToken", value: payload.syncToken });
  metadata.delete("lastError");
  metadata.put({ key: "syncedAt", value: Date.now() });
  await transactionComplete(transaction);
  database.close();
}

async function performOfflineQuranSync() {
  const { syncToken } = await getSyncState();
  const response = await fetch("/api/quran/offline-sync", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ syncToken }),
  });

  if (!response.ok) {
    const result = (await response.json()) as { error?: string };
    throw new Error(result.error ?? "Could not sync offline Quran text.");
  }

  const payload = (await response.json()) as SyncPayload;
  await applyContentSync(payload);
  return getSyncState();
}

export async function recordSyncError(message: string) {
  const database = await openDatabase();
  const transaction = database.transaction("metadata", "readwrite");
  transaction.objectStore("metadata").put({ key: "lastError", value: message });
  await transactionComplete(transaction);
  database.close();
}

export function synchronizeOfflineQuran() {
  if (!activeSync) {
    activeSync = performOfflineQuranSync().finally(() => {
      activeSync = null;
    });
  }
  return activeSync;
}
