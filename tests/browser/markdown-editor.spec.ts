import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/*.workers.dev/**", route => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({ json: path === "/health"
      ? { schemaVersion: 7, capabilities: ["markdown-body", "paper-publication-fields"] }
      : { login: "Liufuyingjie" } });
  });
});

test("typed dates validate, survive draft recovery, and export with the untouched Markdown", async ({ page }) => {
  await page.goto("/new/");
  await expect(page.getByRole("button", { name: "GitHub 登录", exact: true })).toBeVisible();
  const date = page.getByLabel("发布日期", { exact: true });
  const body = "## Formula\n\n$E=mc^2$\n\n[^a]: A footnote\n";
  await expect(date).toHaveAttribute("type", "text");
  await date.fill("2026-02-30");
  expect(await date.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(false);
  await page.getByRole("button", { name: "导出 Markdown", exact: true }).click();
  await expect(page.locator(".form-error")).toContainText("有效的发布日期");
  await expect.poll(() => page.evaluate(() => {
    const draft = localStorage.getItem("yingjie-note-draft:v5:new");
    return draft && JSON.parse(draft).form.publicationDate;
  })).toBe("2026-02-30");
  await page.reload();
  await page.getByRole("button", { name: "恢复草稿", exact: true }).click();
  await expect(date).toHaveValue("2026-02-30");
  expect(await date.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(false);
  await date.fill("2028-02-29");
  expect(await date.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(true);
  await page.getByLabel("论文题目", { exact: true }).fill("Markdown check");
  await page.getByRole("textbox", { name: "笔记正文" }).fill(body);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出 Markdown", exact: true }).click();
  const markdown = await readFile((await (await download).path())!, "utf8");
  expect(markdown).toContain('"publicationDate": "2028-02-29"');
  expect(markdown).toContain(body);
  await date.fill("");
  expect(await date.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(true);
});

test("preview renders formulas, footnotes, checked tasks, aligned tables and highlighted code", async ({ page }) => {
  await page.goto("/new/");
  await expect(page.getByRole("button", { name: "GitHub 登录", exact: true })).toBeVisible();
  await page.getByRole("textbox", { name: "笔记正文" }).fill([
    "## Markdown", "", String.raw`Inline $x_i^2$ and \(\frac{a}{b}\).`, "",
    "$$", String.raw`\sum_{i=1}^{n}i = \frac{n(n+1)}{2}`, "$$", "",
    "- [x] Done", "- [ ] Pending", "", "| Center | Right |", "| :---: | ---: |", "| 1 | 2 |", "",
    "A claim[^a].", "", "[^a]: A **footnote**.", "", "```python", "def f(x):", "    return x + 1", "```", "",
    "`$literal$`", "", "```text", "$literal$", "```",
  ].join("\n"));
  await page.getByRole("button", { name: "预览", exact: true }).click();
  const preview = page.getByRole("region", { name: "Markdown 预览" });
  await expect(preview.locator(".katex")).toHaveCount(3);
  await expect(preview.locator(".katex math")).toHaveCount(3);
  await expect(preview.locator('input[type="checkbox"]').first()).toBeChecked();
  await expect(preview.locator('input[type="checkbox"]').first()).toBeDisabled();
  await expect(preview.locator('th[align="center"]')).toHaveText("Center");
  await expect(preview.locator('a[href="#footnote-a"]')).toBeAttached();
  await expect(preview.locator(".hljs-keyword").first()).toHaveText("def");
  await expect(preview.locator("pre code").last()).toHaveText("$literal$");
  await expect.poll(() => preview.locator(".katex").first().evaluate(element => getComputedStyle(element).fontFamily)).toContain("KaTeX");
});

test("formula button inserts editable source and wide equations scroll on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/new/");
  await expect(page.getByRole("button", { name: "GitHub 登录", exact: true })).toBeVisible();
  const editor = page.getByRole("textbox", { name: "笔记正文" });
  await editor.fill("");
  await page.getByRole("button", { name: "公式", exact: true }).click();
  await expect(editor).toHaveValue("$$\nE = mc^2\n$$\n");
  await editor.fill("$$\n" + Array.from({ length: 35 }, (_, index) => `x_{${index}}`).join(" + ") + "\n$$");
  await page.getByRole("button", { name: "预览", exact: true }).click();
  await expect(page.locator(".editor-preview .katex")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(await page.locator(".editor-preview .math-block").evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
});

test("publishing sends the typed date and original math source through the existing API", async ({ page }) => {
  const body = "## Result\n\n$E=mc^2$\n\n$$\n\\frac{a}{b}\n$$\n";
  let submitted: unknown;
  await page.addInitScript(() => localStorage.setItem("yingjie-research-session", "mock-session"));
  await page.route("**/*.workers.dev/api/papers", route => {
    submitted = route.request().postDataJSON();
    return route.fulfill({ json: { path: "content/papers/mock.md", slug: "mock" } });
  });
  await page.goto("/new/");
  await expect(page.getByText("已登录 @Liufuyingjie", { exact: true })).toBeVisible();
  await page.getByLabel("论文题目", { exact: true }).fill("Formula publication");
  await page.getByLabel("发布日期", { exact: true }).fill("2026-12-07");
  await page.getByRole("textbox", { name: "笔记正文" }).fill(body);
  await page.getByRole("button", { name: "发布笔记", exact: true }).click();
  await expect(page.locator(".save-success")).toBeVisible();
  expect(submitted).toMatchObject({ publicationDate: "2026-12-07", body });
});

test("preview keeps invalid math readable and filters executable HTML", async ({ page }) => {
  await page.goto("/new/");
  await expect(page.getByRole("button", { name: "GitHub 登录", exact: true })).toBeVisible();
  await page.getByRole("textbox", { name: "笔记正文" }).fill(
    String.raw`$\frac{1}{$` + '\n\n<script>window.__markdownExecuted = true</script>\n\n<img src="x" onerror="window.__markdownExecuted = true">\n\n[unsafe](javascript:alert(1))',
  );
  await page.getByRole("button", { name: "预览", exact: true }).click();
  const preview = page.getByRole("region", { name: "Markdown 预览" });
  await expect(preview.locator(".katex-error")).toBeVisible();
  await expect(preview.locator("script, [onerror], a[href^='javascript:']")).toHaveCount(0);
  expect(await page.evaluate(() => (window as Window & { __markdownExecuted?: boolean }).__markdownExecuted)).toBeUndefined();
});
