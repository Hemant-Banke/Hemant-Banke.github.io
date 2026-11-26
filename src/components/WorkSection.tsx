import { Link } from "react-router-dom";
import NoteItem from "./NoteItem";
import { notesInGroup } from "../content/manifest";

/**
 * A home-page preview of one content group (research / projects): heading,
 * the first few line items the full listing uses, and a link to the full,
 * filterable listing.
 */

// How many items to show before deferring to the full listing.
const PREVIEW = 4;

type Props = {
  group: "research" | "projects";
  title: string;
  href: string;
};

export default function WorkSection({ group, title, href }: Props) {
  const notes = notesInGroup(group);
  const shown = notes.slice(0, PREVIEW);
  const headingId = `work-${group}-heading`;

  return (
    <section className="layout home-work" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId} className="work-title">
          {title}
        </h2>
        <Link to={href} className="btn home-recent-all">
          ▸ view all {notes.length}
        </Link>
      </div>
      {shown.length ? (
        <div className="item-list">
          {shown.map((n) => (
            <NoteItem note={n} showTags={false} key={n.slug} />
          ))}
        </div>
      ) : (
        <p className="dim">nothing here yet.</p>
      )}
    </section>
  );
}
