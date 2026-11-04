import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { site } from "../data/site";
import { useHasHover, useIsNarrow, usePresence } from "../lib/hooks";

const links = [
  { to: "/", label: "home", end: true },
  { to: "/digital-garden", label: "garden" },
  { to: "/research", label: "research" },
  { to: "/projects", label: "projects" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);

  // Avatar hover preview — desktop only (real hover + not a narrow screen).
  const hasHover = useHasHover();
  const narrow = useIsNarrow();
  const canPreview = hasHover && !narrow;
  const [preview, setPreview] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const showPreview = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPreview(true), 120);
  };
  const hidePreview = () => {
    window.clearTimeout(timer.current);
    setPreview(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const pop = usePresence(preview, 140);

  return (
    <header className="nav">
      <div className="layout nav-row">
        <div className="nav-brand-wrap">
          <NavLink to="/" className="nav-brand" end onClick={() => setOpen(false)}>
            <img
              className="nav-avatar"
              src={site.avatar}
              alt=""
              width={30}
              height={30}
              decoding="async"
              onMouseEnter={canPreview ? showPreview : undefined}
              onMouseLeave={canPreview ? hidePreview : undefined}
            />
            <span className="nav-brand-text">
              {site.name.split(" ")[0]}
              <span className="accent-green">.</span>
            </span>
          </NavLink>

          {/* Desktop-only hover preview; never mounted on touch / narrow
              screens, so they never download the larger photo. */}
          {canPreview && pop.mounted && (
            <div
              className={"nav-avatar-pop" + (pop.leaving ? " is-leaving" : "")}
              aria-hidden="true"
            >
              <img src={site.avatarLarge} alt="" width={240} height={240} />
              <span className="nav-avatar-cap">
                <span className="dim">~/</span>
                {site.name.toLowerCase().replace(/\s+/g, "-")}.jpg
              </span>
            </div>
          )}
        </div>

        <button
          className="nav-toggle btn"
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "[x] close" : "[≡] menu"}
        </button>

        <nav id="nav-menu" className={"nav-links" + (open ? " open" : "")}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
              onClick={() => setOpen(false)}
            >
              {({ isActive }) => (
                <>
                  <span className="nav-bullet" aria-hidden="true">
                    {isActive ? "▸" : " "}
                  </span>
                  {l.label}
                </>
              )}
            </NavLink>
          ))}
          <a
            href={site.resumePdf}
            target="_blank"
            rel="noreferrer noopener"
            className="nav-item"
            onClick={() => setOpen(false)}
          >
            <span className="nav-bullet" aria-hidden="true">
              {" "}
            </span>
            resume
          </a>
        </nav>
      </div>
    </header>
  );
}
