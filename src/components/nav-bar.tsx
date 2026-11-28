"use client";

import Link from "next/link";
import { type MouseEvent, useSyncExternalStore } from "react";
import { RESUME_URL, SITE_TITLE } from "@/content/profile";

const LINKS = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "technologies", label: "Technologies", short: "Tech" },
  /* Activity and Contact share the last screen, so Contact jumps to the top of the pair and shows both. */
  { id: "activity", label: "Contact" },
] as const;
const SECTIONS = LINKS.map((link) => link.id);
/** A section counts as current once its top rises above this share of the viewport. */
const ACTIVE_LINE = 0.3;
/** The main mouse button; other buttons and modifier keys keep the browser's own open-in-new-tab handling. */
const PRIMARY_BUTTON = 0;

/** Scrolls back to the intro in place and drops any section hash, so the URL stays the bare home page. */
function scrollToTop(event: MouseEvent<HTMLAnchorElement>): void {
  if (event.button !== PRIMARY_BUTTON || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.scrollTo({ top: 0 });
  if (window.location.hash) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/** Within this many px of the page end, the last section counts as current even if its top sits low. */
const BOTTOM_SLACK = 2;

/** The last section whose top has passed the active line, or the last one once the page can't scroll further. */
function currentSection(): string | null {
  const root = document.documentElement;
  if (window.scrollY + window.innerHeight >= root.scrollHeight - BOTTOM_SLACK) {
    return SECTIONS.at(-1) ?? null;
  }
  const line = window.innerHeight * ACTIVE_LINE;
  return SECTIONS.findLast((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line) ?? null;
}

/** A floating pill, clear of the top edge, linking to the page's sections and marking the one in view. */
export function NavBar() {
  const current = useSyncExternalStore(subscribe, currentSection, () => null);
  return (
    <nav className="navbar" aria-label="Sections">
      <Link className="navbar-brand" href="/" onClick={scrollToTop}>
        {SITE_TITLE}
      </Link>
      <ul className="navbar-links">
        {LINKS.map((link) => (
          <li key={link.id}>
            <a className="navbar-link" href={`#${link.id}`} aria-current={current === link.id ? "true" : undefined}>
              {"short" in link ? (
                <>
                  <span className="navbar-label-full">{link.label}</span>
                  <span className="navbar-label-short">{link.short}</span>
                </>
              ) : (
                link.label
              )}
            </a>
          </li>
        ))}
        {/* Desktop only: phones reach the résumé from the intro and Contact, and their navbar is full. */}
        <li className="navbar-resume-item">
          <a className="resume-button" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
            Résumé
          </a>
        </li>
      </ul>
    </nav>
  );
}
