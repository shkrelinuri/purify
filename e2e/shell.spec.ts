import { expect, test, type Page } from "@playwright/test";

async function seedCompletedOnboarding(page: Page) {
  await page.addInitScript(() => {
    const key = "purity-local-v1";
    if (localStorage.getItem(key)) return;
    localStorage.setItem(
      key,
      JSON.stringify({
        onboardingDone: true,
        timezone: "UTC",
        currentStart: "2026-12-01T00:00:00.000Z",
        cookieNoticeDismissed: true,
      }),
    );
  });
  await page.clock.install({ time: new Date("2026-12-04T12:00:00.000Z") });
}

test("shows the mobile app shell", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Purity", exact: true }),
  ).toBeVisible();
  const logo = page.getByRole("img", { name: "Purity logo" });
  const logoBounds = await logo.boundingBox();
  expect(logoBounds?.width).toBeLessThanOrEqual(40);
  expect(logoBounds?.height).toBeLessThanOrEqual(40);
  await expect(
    page.getByRole("navigation", { name: "Primary navigation" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Today" })).toBeVisible();
});

test("cleans up service workers in development", async ({ page }) => {
  test.skip(process.env.PLAYWRIGHT_PRODUCTION === "true");

  await page.goto("/");
  await expect
    .poll(() =>
      page.evaluate(async () =>
        "serviceWorker" in navigator
          ? (await navigator.serviceWorker.getRegistrations()).length
          : 0,
      ),
    )
    .toBe(0);
});

test("keeps the logo bounded when stylesheets fail to load", async ({
  page,
}) => {
  await page.route("**/*.css", (route) => route.abort());
  await page.goto("/");
  const logo = page.getByRole("img", { name: "Purity logo" });
  const logoBounds = await logo.boundingBox();
  expect(logoBounds?.width).toBeLessThanOrEqual(40);
  expect(logoBounds?.height).toBeLessThanOrEqual(40);
});

test("highlights the active bottom tab", async ({ page }) => {
  await page.goto("/protect");
  const protect = page.getByRole("link", { name: "Protect" });
  await expect(protect).toHaveAttribute("aria-current", "page");
});

test("keeps all four bottom tabs on one row on mobile", async ({ page }) => {
  await page.goto("/");
  const tabs = page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link");
  await expect(tabs).toHaveCount(4);
  const tops = await tabs.evaluateAll((elements) =>
    elements.map((element) => Math.round(element.getBoundingClientRect().top)),
  );
  expect(new Set(tops).size).toBe(1);
});

test("Quran tab reads the selected translation and tafsir with audio attribution", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const chapter = {
    id: 1,
    nameSimple: "Al-Fatihah",
    nameArabic: "الفاتحة",
    versesCount: 1,
    translatedName: { name: "The Opening" },
  };

  await page.route("**/api/quran/catalog", (route) =>
    route.fulfill({
      json: {
        chapters: [chapter],
        translations: [
          { id: 20, name: "English translation", authorName: "Translator" },
        ],
        tafsirs: [{ id: 169, name: "English tafsir", authorName: "Scholar" }],
        reciters: [{ id: 7, name: "Reciter" }],
      },
    }),
  );
  await page.route("**/api/quran/chapters/1*", (route) =>
    route.fulfill({
      json: {
        chapter,
        verses: [
          {
            id: 1,
            chapterId: 1,
            verseNumber: 1,
            verseKey: "1:1",
            textUthmani: "بِسْمِ اللَّهِ",
            translations: [
              { id: 20, resourceId: 20, text: "In the name of Allah." },
            ],
            tafsirs: [
              {
                id: 169,
                resourceId: 169,
                text: "An explanation from the source.",
              },
            ],
          },
        ],
      },
    }),
  );
  await page.route("**/api/quran/audio?*", (route) =>
    route.fulfill({
      json: {
        audio: {
          audioUrl: "https://verses.quran.com/sample.mp3",
          timestamps: [
            { verseKey: "1:1", timestampFrom: 0, timestampTo: 5000 },
          ],
        },
      },
    }),
  );
  await page.route("**/api/quran/offline-sync", (route) =>
    route.fulfill({
      json: {
        syncToken: "test-sync-token",
        snapshot: [
          {
            recordType: "chapter",
            id: 1,
            nameSimple: "Al-Fatihah",
            nameArabic: "الفاتحة",
            versesCount: 1,
          },
          {
            recordType: "verse",
            id: 1,
            chapterId: 1,
            verseNumber: 1,
            verseKey: "1:1",
            textUthmani: "بِسْمِ اللَّهِ",
          },
        ],
        mutations: [],
      },
    }),
  );

  await page.goto("/quran");
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(page.getByRole("link", { name: "Quran" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByText("In the name of Allah.")).toBeVisible();
  await page.locator("details summary").click();
  await expect(page.getByText("An explanation from the source.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Play recitation" }),
  ).toBeVisible();
  await expect(page.locator("audio")).toHaveAttribute(
    "src",
    "https://verses.quran.com/sample.mp3",
  );
  await page.locator("audio").evaluate((audio: HTMLAudioElement) => {
    audio.dispatchEvent(new Event("timeupdate"));
  });
  await expect(page.locator(".quran-verse")).toHaveAttribute(
    "aria-current",
    "true",
  );
  const activeVerseCenterOffset = await page
    .locator(".quran-verse[aria-current='true']")
    .evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return Math.abs(bounds.top + bounds.height / 2 - window.innerHeight / 2);
    });
  expect(activeVerseCenterOffset).toBeLessThan(100);
  const player = page.getByRole("region", {
    name: "Quran recitation player",
  });
  const playerAudio = page.locator(".quran-mini-player audio");
  await expect(player).toBeHidden();
  await playerAudio.evaluate((audio: HTMLAudioElement) => {
    audio.dispatchEvent(new Event("play"));
  });
  await expect(player).toBeVisible();
  await expect(
    player.getByRole("button", { name: "Pause recitation" }),
  ).toBeVisible();
  await expect(
    player.getByRole("slider", { name: "Seek recitation" }),
  ).toBeVisible();
  const playerBounds = await player.boundingBox();
  const tabBounds = await page
    .getByRole("navigation", { name: "Primary navigation" })
    .boundingBox();
  expect(playerBounds?.height).toBeLessThan(70);
  expect(playerBounds!.y + playerBounds!.height).toBeLessThan(tabBounds!.y);
  await expect(player.locator(".quran-mini-player-heading")).toContainText(
    "Reciter · Playing",
  );
  await page
    .getByRole("link", { name: "Journey" })
    .evaluate((link: HTMLAnchorElement) => link.click());
  await expect(page).toHaveURL(/\/journey$/);
  await expect(player).not.toBeVisible();
  await expect(playerAudio).toHaveAttribute(
    "src",
    "https://verses.quran.com/sample.mp3",
  );
  await playerAudio.evaluate((audio: HTMLAudioElement) => {
    Object.defineProperty(audio, "paused", {
      configurable: true,
      get: () => false,
    });
    audio.pause = () => {
      audio.setAttribute("data-paused-by-space", "true");
      audio.dispatchEvent(new Event("pause"));
    };
  });
  await page.evaluate(() =>
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: " ",
        code: "Space",
        bubbles: true,
      }),
    ),
  );
  await expect(playerAudio).not.toHaveAttribute("data-paused-by-space", "true");
  await page
    .getByRole("link", { name: "Quran" })
    .evaluate((link: HTMLAnchorElement) => link.click());
  await expect(page).toHaveURL(/\/quran$/);
  await expect(player).toBeVisible();
  await page.evaluate(() =>
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: " ",
        code: "Space",
        bubbles: true,
      }),
    ),
  );
  await expect(playerAudio).toHaveAttribute("data-paused-by-space", "true");
  await expect(player).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Play recitation" }),
  ).toBeVisible();
  await expect(page.getByLabel("Translation")).toBeVisible();
  await expect(
    page.getByText("Arabic text is saved on this device for offline reading."),
  ).toBeVisible();
});

test("searches surahs by name or number", async ({ page }) => {
  const chapters = [
    { id: 1, nameSimple: "Al-Fatihah", nameArabic: "الفاتحة" },
    { id: 2, nameSimple: "Al-Baqarah", nameArabic: "البقرة" },
    { id: 3, nameSimple: "Ali 'Imran", nameArabic: "آل عمران" },
  ];

  await page.route("**/api/quran/catalog", (route) =>
    route.fulfill({
      json: { chapters, translations: [], tafsirs: [], reciters: [] },
    }),
  );
  await page.route("**/api/quran/chapters/*", async (route) => {
    const chapterId = Number(
      new URL(route.request().url()).pathname.split("/").pop(),
    );
    const chapter = chapters.find((item) => item.id === chapterId);
    if (!chapter) {
      await route.fulfill({
        status: 404,
        json: { error: "Chapter not found." },
      });
      return;
    }

    await route.fulfill({
      json: {
        chapter,
        verses: [
          {
            id: chapterId,
            chapterId,
            verseNumber: 1,
            verseKey: `${chapterId}:1`,
            textUthmani: "بِسْمِ اللَّهِ",
          },
        ],
      },
    });
  });
  await page.route("**/api/quran/offline-sync", (route) =>
    route.fulfill({
      json: {
        syncToken: "surah-search-test",
        snapshot: [
          ...chapters.map((chapter) => ({
            recordType: "chapter",
            ...chapter,
            versesCount: 1,
          })),
          ...chapters.map((chapter) => ({
            recordType: "verse",
            id: chapter.id,
            chapterId: chapter.id,
            verseNumber: 1,
            verseKey: `${chapter.id}:1`,
            textUthmani: "بِسْمِ اللَّهِ",
          })),
        ],
        mutations: [],
      },
    }),
  );

  await page.goto("/quran");
  const search = page.getByRole("searchbox", { name: "Search surahs" });
  const surahSelect = page.getByRole("combobox", { name: "Surah" });
  await search.fill("baqarah");
  await expect(surahSelect.locator("option")).toHaveCount(2);
  await expect(surahSelect.locator('option[value="2"]')).toHaveText(
    "2. Al-Baqarah",
  );
  await surahSelect.selectOption("2");
  await expect(
    page.getByRole("heading", { name: "2. Al-Baqarah" }),
  ).toBeVisible();

  await search.fill("3");
  await expect(surahSelect.locator("option")).toHaveCount(2);
  await expect(surahSelect.locator('option[value="3"]')).toHaveText(
    "3. Ali 'Imran",
  );

  await search.fill("");
  await surahSelect.selectOption("1");
  await expect(
    page.getByRole("heading", { name: "1. Al-Fatihah" }),
  ).toBeVisible();
  await expect(
    page.getByText("Arabic text is saved on this device for offline reading."),
  ).toBeVisible();
  await page.unroute("**/api/quran/chapters/*");
  await page.context().setOffline(true);
  await surahSelect.selectOption("2");
  await expect(
    page.getByText(
      "Showing synced Arabic text. Translation and explanation need an internet connection.",
    ),
  ).toBeVisible();
  await expect(page.getByText("بِسْمِ اللَّهِ")).toBeVisible();
});

test("rejects invalid Quran chapter and audio requests", async ({
  request,
}) => {
  const chapterResponse = await request.get(
    "http://127.0.0.1:3000/api/quran/chapters/115",
  );
  const audioResponse = await request.get(
    "http://127.0.0.1:3000/api/quran/audio?chapter=1&reciter=0",
  );
  const resourceResponse = await request.get(
    "http://127.0.0.1:3000/api/quran/chapters/1?translation=invalid",
  );

  expect(chapterResponse.status()).toBe(400);
  expect(audioResponse.status()).toBe(400);
  expect(resourceResponse.status()).toBe(400);
});

test("settings links open useful content and provide a back action", async ({
  page,
}) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "About Purity" }),
  ).toBeVisible();
  await expect(
    page.getByText("Small steps that make change easier"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page).toHaveURL(/\/settings$/);
});

test("back stays inside the app after a direct deep link", async ({ page }) => {
  await page.goto("data:text/html,<title>Outside Purity</title>");
  await page.goto("/about");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page).toHaveURL(/\/settings$/);
});

test("Quran back returns to the previous in-app tab", async ({ page }) => {
  await page.goto("/journey");
  await page.getByRole("link", { name: "Quran" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page).toHaveURL(/\/journey$/);
});

test("explains local storage and remembers dismissing the notice", async ({
  page,
}) => {
  await page.goto("/");
  const notice = page.getByRole("complementary", {
    name: "Privacy and storage notice",
  });
  await expect(notice).toContainText(
    "does not use advertising or analytics cookies",
  );
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(notice).toHaveCount(0);
  await page.reload();
  await expect(notice).toHaveCount(0);
});

test("keeps the storage notice dismissed after reviewing it and changing settings", async ({
  page,
}) => {
  await page.goto("/settings");
  const notice = page.getByRole("complementary", {
    name: "Privacy and storage notice",
  });
  await expect(notice).toBeVisible();
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: "Review storage notice" }).click();
  await expect(notice).toBeVisible();
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: "dark", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "dark", exact: true }),
  ).toHaveClass(/selected/);
  await page.reload();
  await expect(notice).toHaveCount(0);
});

test("does not offer unavailable language options as active settings", async ({
  page,
}) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(
    page.getByRole("button", { name: "English", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Shqip (coming soon)", exact: true }),
  ).toBeDisabled();
});

test("exports saved progress as a JSON download", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: "Got it" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export my data" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("purity-data.json");
  expect(await download.failure()).toBeNull();
});

test("daily challenge completion is disabled and persists for the day", async ({
  page,
}) => {
  await seedCompletedOnboarding(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Mark as done" }).click();
  const completed = page.getByRole("button", {
    name: "Completed",
    exact: true,
  });
  await expect(completed).toBeDisabled();
  await page.waitForFunction(() => {
    const data = JSON.parse(localStorage.getItem("purity-local-v1") ?? "{}");
    return data.challengeCompletions?.length === 1;
  });
  await page.reload();
  await expect(completed).toBeDisabled();
});

test("urge triggers reset when the flow closes or records a victory", async ({
  page,
}) => {
  await seedCompletedOnboarding(page);
  await page.goto("/");
  const openFlow = page.getByRole("button", {
    name: "I'm struggling right now",
  });
  const dialog = page.getByRole("dialog", { name: "Pause and reset" });
  await openFlow.click();
  await dialog.getByRole("button", { name: "Bored", exact: true }).click();
  await dialog.getByRole("button", { name: "Close" }).click();
  await openFlow.click();
  await expect(dialog.locator(".chip.selected")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Alone", exact: true }).click();
  await dialog
    .getByRole("button", { name: "The urge passed. I'm okay now." })
    .click();
  await page.waitForFunction(() => {
    const data = JSON.parse(localStorage.getItem("purity-local-v1") ?? "{}");
    return data.urgeLogs?.[0]?.trigger === "Alone";
  });
  await openFlow.click();
  await expect(dialog.locator(".chip.selected")).toHaveCount(0);
});

test("completes onboarding and opens the struggle and slip flows", async ({
  page,
}) => {
  await page.clock.install({
    time: new Date("2026-12-04T22:30:00+01:00"),
  });
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(
    page.getByRole("heading", { name: "Welcome to Purity" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await page
    .getByPlaceholder("Optional: your reasons")
    .fill("To protect my heart.");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Start now" }).click();
  await expect(
    page.getByRole("heading", { name: "Would you like reminders?" }),
  ).toBeVisible();
  await expect(
    page.getByText('Morning: "Your reminder for today is ready."'),
  ).toBeVisible();
  await page.getByRole("button", { name: "Skip for now" }).click();
  await expect(
    page.getByRole("button", { name: "I'm struggling right now" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Alhamdulillah, I stayed strong today" })
    .click();
  await expect(
    page.getByText("Alhamdulillah. Check-in complete."),
  ).toBeVisible();
  await page.getByRole("button", { name: "I'm struggling right now" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Pause. You don't have to act on this.",
    }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "You have 0 days clean. Don't trade them for a few minutes you'll regret.",
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start a 10-minute pause" }).click();
  await expect(page.getByText("10:00")).toBeVisible();
  await page
    .getByRole("button", { name: "The urge passed. I'm okay now." })
    .click();
  if (process.env.PLAYWRIGHT_PRODUCTION === "true") {
    await expect(
      page.getByText("The urge passed. It is recorded as a victory."),
    ).toBeVisible();
  } else {
    await expect(
      page.getByText(
        /Sahih al-Bukhari 6491, Sahih Muslim 131: Whoever intends/,
      ),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "I slipped" }).click();
  await expect(
    page.getByRole("heading", { name: "You slipped. You're not finished." }),
  ).toBeVisible();
});

test("onboarding back buttons preserve answers and return to the prior step", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  const reasons = page.getByPlaceholder("Optional: your reasons");
  await reasons.fill("Protect my focus.");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(
    page.getByRole("heading", { name: "Welcome to Purity" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(reasons).toHaveValue("Protect my focus.");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByRole("heading", { name: "When will you begin?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(reasons).toHaveValue("Protect my focus.");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Start now" }).click();
  await expect(
    page.getByRole("heading", { name: "Would you like reminders?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(
    page.getByRole("heading", { name: "When will you begin?" }),
  ).toBeVisible();
});

test("blocks future onboarding start dates", async ({ page }) => {
  await page.clock.install({
    time: new Date("2026-12-04T12:00:00+01:00"),
  });
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("checkbox", { name: "I've been clean since" }).check();
  const startDate = page.getByLabel("Start date");
  await expect(startDate).toHaveAttribute("max", "2026-12-04");
  await startDate.fill("2026-12-05");
  await expect(page.getByRole("button", { name: "Begin" })).toBeDisabled();
  await expect(
    page.getByText("Choose today or an earlier date.", { exact: true }),
  ).toBeVisible();
  await startDate.fill("2026-12-04");
  await expect(page.getByRole("button", { name: "Begin" })).toBeEnabled();
});

test("onboarding can request notification permission", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["notifications"]);
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Start now" }).click();
  await page
    .getByRole("button", { name: "Enable browser notifications" })
    .click();
  await expect(
    page.getByRole("button", { name: "I'm struggling right now" }),
  ).toBeVisible();
});

test("local recovery flows work offline after the app shell is cached", async ({
  page,
  context,
}) => {
  test.skip(
    process.env.PLAYWRIGHT_PRODUCTION !== "true",
    "Offline service-worker coverage must run against the production build.",
  );
  await page.clock.install({
    time: new Date("2026-12-04T22:30:00+01:00"),
  });
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page
    .getByPlaceholder("Optional: your reasons")
    .fill("To protect my heart.");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Start now" }).click();
  await page.getByRole("button", { name: "Skip for now" }).click();
  await page
    .getByRole("textbox", { name: "My plan for an urge" })
    .fill("If I feel an urge, I will leave the room.");

  const appShellCached = await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    const cacheNames = await caches.keys();
    for (const name of cacheNames) {
      const cache = await caches.open(name);
      const requiredPages = ["/", "/journey", "/protect", "/settings"];
      const matches = await Promise.all(
        requiredPages.map((path) =>
          cache.match(new URL(path, window.location.origin).href),
        ),
      );
      if (matches.every(Boolean)) return true;
    }
    return false;
  });
  expect(appShellCached).toBe(true);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "I'm struggling right now" }),
  ).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "My plan for an urge" }),
  ).toHaveValue("If I feel an urge, I will leave the room.");
  await page
    .getByRole("button", { name: "Alhamdulillah, I stayed strong today" })
    .click();
  await expect(
    page.getByText("Alhamdulillah. Check-in complete."),
  ).toBeVisible();
  await page.getByRole("button", { name: "I'm struggling right now" }).click();
  await page.getByRole("button", { name: "Start a 10-minute pause" }).click();
  await page
    .getByRole("button", { name: "The urge passed. I'm okay now." })
    .click();
  await page.getByRole("link", { name: "Journey" }).click();
  await expect(page.getByRole("heading", { name: "Journey" })).toBeVisible();
  await expect(
    page.locator(".stat").filter({ hasText: "Urges beaten" }).getByText("1"),
  ).toBeVisible();
});

test("production hides unapproved teachings and disables the admin route", async ({
  page,
}) => {
  test.skip(process.env.PLAYWRIGHT_PRODUCTION !== "true");

  await page.addInitScript(() => {
    localStorage.setItem(
      "purity-local-v1",
      JSON.stringify({
        onboardingDone: true,
        currentStart: new Date().toISOString(),
        cookieNoticeDismissed: true,
      }),
    );
  });
  await page.goto("/");
  await expect(
    page.getByText("No approved reminder is available yet. Check back later."),
  ).toBeVisible();

  const adminResponse = await page.goto("/admin");
  expect(adminResponse?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Admin" })).toHaveCount(0);
});
