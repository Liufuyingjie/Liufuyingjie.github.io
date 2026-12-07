import sanitizeHtml from "sanitize-html";
import { markdownAttributes, markdownTags, renderMarkdown as render } from "../shared/markdown";

export type { Heading } from "../shared/markdown";
export function renderMarkdown(body: string) {
  return render(body, html => sanitizeHtml(html, {
    allowedTags: markdownTags,
    allowedAttributes: Object.fromEntries(Object.entries(markdownAttributes).map(([tag, attrs]) => [tag, [...markdownAttributes["*"], ...attrs]])),
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, ...(attribs.href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {}) } }),
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
      input: (tagName, attribs) => ({ tagName, attribs: { ...(attribs.checked !== undefined ? { checked: "" } : {}), type: "checkbox", disabled: "" } }),
    },
  }));
}
