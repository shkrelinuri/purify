import { BackButton } from "@/components/back-button";

export default function TermsPage() {
  return (
    <main className="content info-page">
      <BackButton fallback="/settings" />
      <h1>Terms of use</h1>
      <p className="soft small">Preview terms · Updated December 2026</p>
      <section className="card">
        <h2>Using Purity</h2>
        <p>
          Purity provides reflection and habit-support tools. You decide whether
          and how to use them. The app does not promise a particular outcome and
          is not a substitute for professional health care, counselling, or
          advice from a qualified religious scholar.
        </p>
      </section>
      <section className="card">
        <h2>Your progress and content</h2>
        <p>
          In this preview, progress is saved in your browser. Keep your device
          secure and export information you want to retain. Do not rely on this
          preview as the only copy of important information.
        </p>
      </section>
      <section className="card">
        <h2>Quran content</h2>
        <p>
          Quran text, translations, tafsir, and recitations are provided by
          Quran Foundation and their credited contributors. Offline Arabic text
          is obtained through Quran Foundation&apos;s Content Sync service and
          is refreshed when the app is online. It is for your personal reading
          in Purity; do not copy, redistribute, rehost, or use it to create a
          separate content service. Audio is streamed and is not offered for
          download by Purity. Your use is also subject to{" "}
          <a href="https://api-docs.quran.foundation/legal/developer-terms/">
            Quran Foundation&apos;s developer terms
          </a>
          .
        </p>
        <p>
          Quran Foundation API access must be configured by the service
          operator. Without that access, the live reader and first offline sync
          may be unavailable.
        </p>
      </section>
      <section className="card">
        <h2>Respectful use</h2>
        <p>
          Please do not use Purity to harass, shame, or monitor another person.
          The app is intended for voluntary, personal use.
        </p>
      </section>
      <section className="card">
        <h2>Before public launch</h2>
        <p>
          These preview terms are not a final agreement. They must be reviewed
          and replaced with complete legal terms before public launch.
        </p>
      </section>
    </main>
  );
}
