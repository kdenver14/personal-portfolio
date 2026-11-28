"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";

/**
 * The "View more" fold. Projects is centred in its screen, so opening or closing the fold re-centres it and would
 * slide the toggle away from the pointer. This toggles the fold by hand and scrolls back by however far the toggle
 * moved, in the same frame. Before the script loads, the native toggle still works.
 */
export function MoreFold({ summary, children }: { summary: ReactNode; children: ReactNode }) {
  const fold = useRef<HTMLDetailsElement>(null);

  const toggle = (event: MouseEvent<HTMLElement>) => {
    const details = fold.current;
    if (!details) return;
    event.preventDefault();
    const before = event.currentTarget.getBoundingClientRect().top;
    details.open = !details.open;
    window.scrollBy({ top: event.currentTarget.getBoundingClientRect().top - before, behavior: "instant" });
  };

  return (
    <details ref={fold} className="more-fold">
      <summary className="more-toggle" onClick={toggle}>
        {summary}
      </summary>
      {children}
    </details>
  );
}
