import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Figure } from "../content/types";
import { usePresence } from "../lib/hooks";
import ImageViewer from "./ImageViewer";

/**
 * A note's figures (frontmatter `figures:`), lifted from its attached
 * reports/slides. Clicking one opens the in-page viewer.
 */
export function FigureGallery({ figures }: { figures: Figure[] }) {
  const [open, setOpen] = useState<number | null>(null);
  // Remember the last figure so the viewer can animate out showing it.
  const last = useRef(0);
  if (open !== null) last.current = open;
  const viewer = usePresence(open !== null, 160);
  if (!figures?.length) return null;
  return (
    <section className="figures" aria-label="figures">
      <h2 className="figures-head dim">
        <span aria-hidden="true">── </span>figures
        <span aria-hidden="true"> ──</span>
      </h2>
      <div className="figures-grid">
        {figures.map((f, i) => (
          <figure className="fig" key={f.src}>
            <a
              href={f.src}
              target="_blank"
              rel="noreferrer noopener"
              className="fig-frame"
              aria-haspopup="dialog"
              onClick={(e) => {
                // modified clicks keep the browser's own new-tab behaviour
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                setOpen(i);
              }}
            >
              <img src={f.src} alt={f.caption ?? `figure ${i + 1}`} loading="lazy" />
            </a>
            <figcaption>
              <span className="fig-num">fig. {i + 1}</span>
              {f.caption && <span className="fig-cap">{f.caption}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      {viewer.mounted && (
        <ImageViewer
          figures={figures}
          index={last.current}
          leaving={viewer.leaving}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}

/** Row of small thumbnails for a listing item; each leads to the note. */
export function FigureStrip({
  figures,
  slug,
  max = 4,
}: {
  figures: Figure[];
  slug: string;
  max?: number;
}) {
  if (!figures?.length) return null;
  const shown = figures.slice(0, max);
  const more = figures.length - shown.length;
  return (
    <div className="fig-strip">
      {shown.map((f) => (
        <Link
          key={f.src}
          to={`/digital-garden/${slug}`}
          className="fig-thumb"
          title={f.caption}
        >
          <img src={f.src} alt={f.caption ?? ""} loading="lazy" />
        </Link>
      ))}
      {more > 0 && (
        <Link to={`/digital-garden/${slug}`} className="fig-more dim">
          +{more}
        </Link>
      )}
    </div>
  );
}
