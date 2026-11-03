// Shape of the content manifest produced at build time by
// plugins/vite-plugin-content.ts. Everything the app knows about the garden
// (notes, folder-groups, the knowledge graph, the folder tree) lives here.

export type NodeType = "note" | "group";

// A primary/artifact link on a page (frontmatter `links:`) — repo, pdf, demo…
export interface Artifact {
  label: string;
  href: string;
}

// A figure lifted from a page's attachments (frontmatter `figures:`).
export interface Figure {
  src: string;
  caption?: string;
}

export interface NoteMeta {
  slug: string; // route id, e.g. "systems/append-only-logs"
  title: string;
  group: string; // owning folder path relative to digital-garden/, e.g. "systems"
  groupSlug: string; // graph id of the owning group node
  file: string; // path relative to digital-garden/, e.g. "systems/logs.md"
  date?: string;
  tags: string[];
  summary?: string;
  byline?: string; // optional subtitle, e.g. authors · venue (used by research)
  status?: string; // optional badge, e.g. "shipped" / "wip" (used by projects)
  star: boolean; // featured — drawn with a ★ wherever it is listed
  artifacts: Artifact[]; // primary links (pdf, github, demo…) from frontmatter
  figures: Figure[]; // images from the attachments, from frontmatter `figures:`
  html: string; // rendered markdown body
  wordCount: number;
  links: string[]; // note slugs this note points at (resolved wiki-links)
  brokenLinks: string[]; // wiki-link targets that resolved to nothing
  backlinks: string[]; // note slugs that point at this note
}

export interface GroupMeta {
  slug: string; // graph id, e.g. "group:systems"
  name: string; // display name, e.g. "systems"
  path: string; // folder path relative to digital-garden/
  parent?: string; // parent group slug, if nested
  color: string; // accent hex assigned deterministically
  noteSlugs: string[];
}

export interface GraphNode {
  id: string; // note slug or group slug
  type: NodeType;
  label: string;
  group: string; // group path, used for coloring
  color: string;
  degree: number; // number of incident edges
  star?: boolean; // featured note — drawn with a ★
}

export interface GraphEdge {
  source: string;
  target: string;
  kind: "contains" | "link" | "subgroup";
}

export interface TreeNode {
  type: NodeType;
  name: string;
  slug: string;
  color?: string;
  star?: boolean;
  children?: TreeNode[];
}

export interface Manifest {
  notes: NoteMeta[];
  groups: GroupMeta[];
  graph: { nodes: GraphNode[]; edges: GraphEdge[] };
  tree: TreeNode[];
  generatedAt: string;
}

// ---------------------------------------------------------------------------
// Pre-baked graph layouts (src/generated/layouts.json), produced by
// plugins/graph-layout.mjs. The force simulation is a pure function of the
// content, so it runs once at build time; AsciiGraph reads these world-space
// positions instead of settling the graph in the browser.
// ---------------------------------------------------------------------------

/** World-space node positions, keyed by graph node id: `{ id: [x, y] }`. */
export type GraphPositions = Record<string, [number, number]>;

/**
 * A note's subset graph: the note, its group, and everything one hop away —
 * node ids resolved against `manifest.graph.nodes`, plus the edges among them.
 */
export interface SubGraph {
  nodeIds: string[];
  edges: GraphEdge[];
  positions: GraphPositions;
}

export interface Layouts {
  full: { positions: GraphPositions };
  notes: Record<string, SubGraph>;
  generatedAt: string;
}
