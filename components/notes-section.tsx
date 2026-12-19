import { getAllPapers } from "../data/papers";
import { publicationTime } from "../lib/papers";
import NotesExplorer from "./notes-explorer";
import { plainText } from "../shared/note-format";
export default function NotesSection({ mode = "home" }: { mode?: "home" | "tags" | "search" }) {
  const items = getAllPapers().map(p => ({
    slug: p.slug, title: p.title, subtitle: p.subtitle, summary: p.summary,
    date: p.kind === "paper" ? publicationTime(p.metadata) : p.createdAt.slice(0, 10), kind: p.kind,
    tags: p.tags, venue: p.kind === "paper" ? String(p.metadata.journal ?? "").trim() : "",
    searchText: `${p.body} ${plainText(p.body)} ${p.meta.map(m => m.value).join(" ")}`,
  }));
  return <NotesExplorer items={items} mode={mode}/>;
}
