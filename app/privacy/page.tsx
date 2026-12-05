import { BackButton } from "@/components/back-button";

export default function PrivacyPage() {
  return (
    <main className="content info-page">
      <BackButton fallback="/settings" />
      <h1>Privacy</h1>
      <p className="soft small">
        Current local-only preview · Updated December 2026
      </p>
      <section className="card">
        <h2>What this version stores</h2>
        <p>
          Your progress, reasons, check-ins, selected theme, language, and
          notification preferences are saved in this browser&apos;s local
          storage. They stay on this device unless you export them or share
          access to the device/browser profile.
        </p>
        <p>
          The browser timezone name is saved during onboarding to support local
          date calculations. Purity does not request GPS or device location
          access.
        </p>
        <p>
          Clearing this site&apos;s browser data can remove your saved progress.
          Use <strong>Settings → Export my data</strong> to keep a copy.
        </p>
      </section>
      <section className="card">
        <h2>Cookies and tracking</h2>
        <p>
          This preview does not use advertising or analytics cookies, session
          recording, or analytics trackers. It uses browser local storage for
          app preferences and progress. The notice can be dismissed; dismissing
          it does not enable tracking.
        </p>
      </section>
      <section className="card">
        <h2>Quran reader and Quran Foundation</h2>
        <p>
          When you use the Quran reader, Purity requests chapter text,
          translations, tafsir resources, and reciter information from Quran
          Foundation through the Purity server. The server credentials are not
          sent to your browser. The browser streams the selected recitation
          directly from Quran Foundation, so its audio provider may receive your
          IP address and standard connection metadata.
        </p>
        <p>
          If you choose offline sync, canonical Arabic text and chapter
          information are stored in this browser&apos;s IndexedDB. Purity
          attempts to check for updates every six days when you are online, and
          retries when connectivity returns. A copy can remain stale when the
          device has been offline; its last sync date is shown in the reader.
          Clear this site&apos;s browser data to remove the local copy. Quran
          text is not included in the app&apos;s data export.
        </p>
        <p>
          Quran Foundation and the credited translators, tafsir contributors,
          and reciters provide this content under their applicable terms. Review{" "}
          <a href="https://api-docs.quran.foundation/legal/developer-terms/">
            Quran Foundation&apos;s developer terms
          </a>{" "}
          for their data handling and content conditions.
        </p>
      </section>
      <section className="card">
        <h2>Permissions</h2>
        <p>
          Purity does not request camera, microphone, contacts, or GPS access.
          Browser notification permission is only requested after you choose
          “Enable browser notifications” in Settings. Permission alone does not
          mean scheduled reminders are active in this preview.
        </p>
      </section>
      <section className="card">
        <h2>Future account features</h2>
        <p>
          Account sync, cloud storage, deletion, and push delivery are not
          active in this local-only preview. Before those features launch, this
          notice must be updated with the final service providers, data
          handling, and account controls.
        </p>
      </section>
      <p className="small soft">
        This is a product privacy summary, not final legal advice. A reviewed
        policy is required before public launch.
      </p>
    </main>
  );
}
