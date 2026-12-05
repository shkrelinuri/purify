import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, within } from "@testing-library/react";
import Home from "./page";

const originalCrypto = globalThis.crypto;

function seedOnboarding() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    "purity-local-v1",
    JSON.stringify({
      onboardingDone: true,
      timezone: "UTC",
      currentStart: "2026-12-01T00:00:00.000Z",
      cookieNoticeDismissed: true,
    })
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "crypto",
    Object.create(originalCrypto, {
      randomUUID: { value: () => "test-uuid-1234", writable: true },
    })
  );
  if (typeof window !== "undefined") {
    window.localStorage.clear();
    seedOnboarding();
  }
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  if (typeof window !== "undefined") {
    window.localStorage.clear();
  }
});

describe("Home page", () => {
  it("renders the streak hero section", () => {
    const { container } = render(<Home />);
    const text = within(container).getByText("days clean", {
      selector: "span",
      exact: false,
    });
    expect(text).toBeDefined();
  });

  it("renders the struggling button", () => {
    const { container } = render(<Home />);
    const button = within(container).getByRole("button", {
      name: "I'm struggling right now",
    });
    expect(button).toBeDefined();
  });

  it("renders the slip link", () => {
    const { container } = render(<Home />);
    const button = within(container).getByRole("button", { name: "I slipped" });
    expect(button).toBeDefined();
  });

  it("renders today's challenge section", () => {
    const { container } = render(<Home />);
    const eyebrow = within(container).getByText("Today's challenge", {
      selector: "p",
      exact: false,
    });
    expect(eyebrow).toBeDefined();
  });

  it("renders today's reminder section", () => {
    const { container } = render(<Home />);
    const eyebrow = within(container).getByText("Today's reminder", {
      selector: "p",
      exact: false,
    });
    expect(eyebrow).toBeDefined();
  });
});
