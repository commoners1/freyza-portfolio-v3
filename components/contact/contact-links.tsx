import { site } from "@/lib/site";

/** The plain ways to reach Freyza, under the sticker picker on Home and Contact. */
export function ContactLinks() {
  return (
    <>
      <p className="mt-12 text-center text-muted">
        Or skip the stickers:{" "}
        <a href={site.linkedin} rel="me noopener noreferrer" target="_blank" className="link text-ink">
          message me on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
        </a>{" "}
        or email{" "}
        <a href={`mailto:${site.email}`} className="link text-ink [overflow-wrap:anywhere]">
          {site.email}
        </a>
        .
      </p>
      <p className="mt-3 text-center text-muted">
        The code is on{" "}
        <a href={site.github} rel="me noopener noreferrer" target="_blank" className="link text-ink">
          GitHub<span className="sr-only"> (opens in a new tab)</span>
        </a>
        , and older projects on{" "}
        <a href={site.githubOld} rel="me noopener noreferrer" target="_blank" className="link text-ink">
          my earlier account<span className="sr-only"> on GitHub (opens in a new tab)</span>
        </a>
        .
      </p>
    </>
  );
}
