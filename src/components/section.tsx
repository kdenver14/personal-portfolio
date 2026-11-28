import type { ReactNode } from "react";

/**
 * The section itself carries `id`, so a navbar jump lands on the section, not its heading. `fill` makes it at least
 * a screen tall with its content centred, like the intro. `hideTitle` keeps the heading for screen readers only.
 */
export function Section({
  id,
  title,
  hideTitle = false,
  fill = false,
  children,
}: {
  id: string;
  title: string;
  hideTitle?: boolean;
  fill?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} className={fill ? "section is-fill" : "section"} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={hideTitle ? "section-title sr-only" : "section-title"}>
        {title}
      </h2>
      {children}
    </section>
  );
}
