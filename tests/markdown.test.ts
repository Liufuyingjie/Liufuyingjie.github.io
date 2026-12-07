import test from "node:test";
import assert from "node:assert/strict";
import { renderMarkdown } from "../lib/markdown";

test("all supported math delimiters and math fences render accessible KaTeX", () => {
  for (const source of [
    "$E=mc^2$", "公式$x_i^2$与正文", String.raw`\(\frac{a}{b}\)`,
    "$$x^2$$", "$$\n\\begin{aligned}a&=b+c\\\\d&=e\\end{aligned}\n$$",
    String.raw`\[\sum_{i=1}^n i\]`, "\\[\n\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}\n\\]",
    "```math\n\\int_0^1 x dx\n```", "```latex\nx_1\n```", "```tex\nx_2\n```",
    "> $$\n> x^2\n> $$", "- $x_i$",
  ]) {
    const { html } = renderMarkdown(source);
    assert.match(html, /class="katex"/, source);
    assert.match(html, /<math /, source);
    assert.doesNotMatch(html, /markdown-math-|katex-error/, source);
  }
});

test("code, escaped dollars, and prices remain literal", () => {
  for (const source of ["`$x$`", "```text\n$x$ \\(y\\)\n```", "    $x$\n", String.raw`\$100 and \$200`, "$100 and $200"]) {
    assert.doesNotMatch(renderMarkdown(source).html, /class="katex"/, source);
  }
});

test("GFM preserves task states, table alignment, nesting, strikethrough and reference links", () => {
  const { html } = renderMarkdown([
    "- [x] Done", "- [ ] Pending", "  - **Nested**", "", "~~Old~~ [Reference][ref]", "",
    "[ref]: https://example.com", "", "| Left | Center | Right |", "| :--- | :---: | ---: |", "| $x$ | 2 | 3 |",
  ].join("\n"));
  assert.match(html, /<input[^>]*checked[^>]*disabled/);
  assert.equal((html.match(/type="checkbox"/g) || []).length, 2);
  assert.match(html, /<strong>Nested<\/strong>/);
  assert.match(html, /<del>Old<\/del>/);
  assert.match(html, /href="https:\/\/example.com"/);
  assert.match(html, /<th align="center">Center/);
  assert.match(html, /<th align="right">Right/);
  assert.match(html, /class="katex"/);
});

test("footnotes keep working anchors and support math in their content", () => {
  const { html } = renderMarkdown("A claim[^proof].\n\n[^proof]: Proof with $x^2$ and **evidence**.\n");
  assert.match(html, /href="#footnote-proof"/);
  assert.match(html, /id="footnote-proof"/);
  assert.match(html, /href="#footnote-ref-proof"/);
  assert.match(html, /class="katex"/);
  assert.match(html, /<strong>evidence<\/strong>/);
});

test("code highlighting escapes markup and unknown languages remain readable", () => {
  const { html } = renderMarkdown('```python\ndef f(x):\n    return "<img onerror=alert(1)>"\n```');
  assert.match(html, /hljs-keyword/);
  assert.match(html, /&lt;img/);
  assert.doesNotMatch(html, /<img/);
  assert.match(renderMarkdown("```unknown-language\n<script>x</script>\n```").html, /&lt;script&gt;x&lt;\/script&gt;/);
});

test("bad formulas are readable and trusted math does not enable unsafe author HTML", () => {
  const { html } = renderMarkdown(String.raw`$\unknowncommand{x}$ and $\href{javascript:alert(1)}{click}$` + '\n\n<script>alert(1)</script>\n\n<img src="javascript:alert(1)" onerror="alert(1)">\n\n<iframe src="https://example.com"></iframe><span style="position:fixed">text</span>');
  assert.match(html, /unknowncommand/);
  assert.match(renderMarkdown(String.raw`$\frac{1}{$`).html, /katex-error/);
  assert.doesNotMatch(html, /<script|<iframe|onerror=|href="javascript:|src="javascript:|position:fixed/);
  assert.match(renderMarkdown('<details open><summary>More</summary><p>H<sub>2</sub>O and <kbd>Ctrl</kbd></p></details>').html, /<details open/);
});

test("render calls isolate math, headings and footnote state", () => {
  const first = renderMarkdown("## First\n\n$x$[^a]\n\n[^a]: A");
  const second = renderMarkdown("## Second\n\n$y$");
  assert.equal(first.headings[0].id, "heading-1");
  assert.equal(second.headings[0].id, "heading-1");
  assert.doesNotMatch(second.html, /footnotes|markdown-math-/);
});
