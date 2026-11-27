import type { ReactNode } from "react";

/** `hideTitle` keeps the heading for screen readers and as the navbar's landing spot, but doesn't show it. */
export function Section({
  id,
  title,
  hideTitle = false,
  children,
}: {
  id: string;
  title: string;
  hideTitle?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="section" aria-labelledby={id}>
      <h2 id={id} className={hideTitle ? "section-title sr-only" : "section-title"}>
        {title}
      </h2>
      {children}
    </section>
  );
}
