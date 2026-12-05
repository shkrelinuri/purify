import { BackButton } from "@/components/back-button";
import { QuranReader } from "@/components/quran-reader";

export default function QuranPage() {
  return (
    <main className="content info-page">
      <BackButton fallback="/" />
      <h1>Quran</h1>
      <QuranReader />
    </main>
  );
}
