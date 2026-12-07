import { Marked, type TokenizerAndRendererExtension } from "marked";
import markedFootnote from "marked-footnote";
import katex from "katex";
import hljs from "highlight.js/lib/common";
import { plainText } from "./note-format";

export type Heading = { id: string; text: string; level: number };
export const markdownTags = [
  "a", "abbr", "b", "blockquote", "br", "caption", "cite", "code", "col", "colgroup",
  "dd", "del", "details", "dfn", "div", "dl", "dt", "em", "figcaption", "figure",
  "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i", "img", "input", "kbd", "li",
  "mark", "ol", "p", "pre", "q", "rp", "rt", "ruby", "s", "samp", "section", "small",
  "span", "strong", "sub", "summary", "sup", "table", "tbody", "td", "th", "thead",
  "time", "tr", "u", "ul", "var", "wbr",
];
export const markdownAttributes: Record<string, string[]> = {
  "*": ["id", "class", "title", "role", "aria-label", "aria-labelledby", "aria-describedby", "aria-hidden"],
  a: ["href", "target", "rel", "data-footnote-ref", "data-footnote-backref"],
  img: ["src", "alt", "width", "height", "loading"],
  input: ["type", "checked", "disabled"],
  ol: ["start", "reversed"], li: ["value"],
  th: ["align", "colspan", "rowspan", "scope"], td: ["align", "colspan", "rowspan"],
  col: ["span"], colgroup: ["span"], details: ["open"], time: ["datetime"],
  section: ["data-footnotes"],
};

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

/** Both the browser preview and static articles use this exact parser. */
export function renderMarkdown(body: string, sanitize: (html: string) => string) {
  const headings: Heading[] = [];
  const math: string[] = [];
  let count = 0;
  let marker = "\uE000markdown-math-";
  while (body.includes(marker)) marker += "-";
  const renderMath = (source: string, displayMode: boolean) => {
    const index = math.push(katex.renderToString(source, {
      displayMode, throwOnError: false, trust: false, strict: "ignore",
      output: "htmlAndMathml", maxExpand: 1000, maxSize: 20,
    })) - 1;
    return `${marker}${index}\uE001`;
  };
  const blockMath: TokenizerAndRendererExtension = {
    name: "blockMath", level: "block",
    start: source => source.match(/(?:^|\n) {0,3}(?:\$\$|\\\[)/)?.index,
    tokenizer(source) {
      const match = /^ {0,3}\$\$[ \t]*\n?([\s\S]+?)\$\$[ \t]*(?:\n|$)/.exec(source)
        || /^ {0,3}\\\[[ \t]*\n?([\s\S]+?)\\\][ \t]*(?:\n|$)/.exec(source);
      if (match) return { type: "blockMath", raw: match[0], text: match[1].trim() };
    },
    renderer: token => `<div class="math-block">${renderMath(token.text, true)}</div>\n`,
  };
  const inlineMath: TokenizerAndRendererExtension = {
    name: "inlineMath", level: "inline",
    start: source => source.search(/\$|\\\(/),
    tokenizer(source) {
      const display = /^\$\$([^\n]+?)\$\$/.exec(source);
      const parens = /^\\\(([^\n]+?)\\\)/.exec(source);
      if (display || parens) {
        const match = (display || parens)!;
        return { type: "inlineMath", raw: match[0], text: match[1].trim(), display: !!display };
      }
      const match = /^\$((?:\\[^\n]|[^\\$\n])+?)\$(?!\d)/.exec(source);
      if (match && match[1].trim() === match[1]) return { type: "inlineMath", raw: match[0], text: match[1], display: false };
    },
    renderer: token => renderMath(token.text, token.display),
  };
  const markdown = new Marked({ gfm: true, breaks: false, async: false });
  markdown.use(markedFootnote({ description: "脚注", backRefLabel: "返回正文" }));
  markdown.use({ extensions: [blockMath, inlineMath], renderer: {
    heading({ tokens, depth, text }) {
      const id = `heading-${++count}`;
      if (depth <= 3) headings.push({ id, text: plainText(text), level: depth });
      return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
    },
    table({ header, rows }) {
      const cell = (item: typeof header[number], tag: string) => `<${tag}${item.align ? ` align="${item.align}"` : ""}>${this.parser.parseInline(item.tokens)}</${tag}>`;
      return `<div class="table-scroll"><table><thead><tr>${header.map(c => cell(c, "th")).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(c => cell(c, "td")).join("")}</tr>`).join("")}</tbody></table></div>`;
    },
    code({ text, lang }) {
      const language = (lang || "").trim().split(/\s+/)[0].toLowerCase();
      if (["math", "latex", "tex"].includes(language)) return `<div class="math-block">${renderMath(text, true)}</div>\n`;
      const highlighted = language && hljs.getLanguage(language)
        ? hljs.highlight(text, { language, ignoreIllegals: true }).value : escapeHtml(text);
      return `<pre><code class="hljs${language ? ` language-${escapeHtml(language)}` : ""}">${highlighted}</code></pre>\n`;
    },
    link({ href, title, tokens }) {
      return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}${/^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ""}>${this.parser.parseInline(tokens)}</a>`;
    },
    image({ href, title, text }) {
      return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${title ? ` title="${escapeHtml(title)}"` : ""} loading="lazy">`;
    },
  } });
  const safe = sanitize(markdown.parse(body, { async: false }));
  // Insert only KaTeX-generated markup after sanitizing author HTML, preserving
  // its MathML, SVG and layout without allowing those features in raw HTML.
  const html = safe.replace(new RegExp(`${marker}(\\d+)\uE001`, "g"), (_, index: string) => math[Number(index)]);
  return { html, headings };
}
