"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { recordInternalNavigation } from "@/components/back-button";

const tabs = [
  { href: "/", label: "Today" },
  { href: "/journey", label: "Journey" },
  { href: "/quran", label: "Quran" },
  { href: "/protect", label: "Protect" },
] as const;

export function BottomTabs() {
  const pathname = usePathname();

  return (
    <nav className="bottom-tabs" aria-label="Primary navigation">
      {tabs.map((tab) => {
        const active =
          tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            className={`tab ${active ? "active" : ""}`}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            onClick={(event) => {
              const isPlainLeftClick = recordInternalNavigation(
                event.nativeEvent,
                tab.href,
              );
              if (!navigator.onLine && isPlainLeftClick) {
                event.preventDefault();
                window.location.assign(tab.href);
              }
            }}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
