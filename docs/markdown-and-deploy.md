# Markdown 写笔记与重新部署

本次更新将「写笔记 / 编辑笔记」的发布日期改为直接输入，并统一编辑器预览与发布后文章的 Markdown 解析规则。

## 1. 日期直接填写

在「发布日期」中输入 `YYYY-MM-DD`，例如 `2026-12-07`。不再弹出日期选择器，也可以留空。

`2026-02-30` 等无效日期会提示修正，避免导出或发布时悄悄丢失日期。尚未写完的日期会随本机草稿保留。

## 2. Markdown 支持范围

支持标准 Markdown 和 GitHub Flavored Markdown 的标题、段落、粗体、斜体、删除线、引用、嵌套列表、分隔线、链接、引用式链接、图片、自动链接、围栏代码块、缩进代码块、任务列表和表格。表格支持左 / 中 / 右对齐，宽表格可横向滚动。

同时支持：

- 脚注：`这是一句话[^a]`，再在文末写 `[^a]: 脚注内容`。
- 代码高亮：围栏代码块后写语言名，例如 `python`、`javascript`、`typescript`、`bash`、`json`、`cpp`。未识别的语言正常显示代码原文。
- 安全 HTML：例如 `<details>` / `<summary>` 折叠内容、`<sub>` 下标、`<sup>` 上标和 `<kbd>` 按键。
- 数学公式：由 KaTeX 渲染，支持分式、上下标、求和、积分、矩阵与 aligned 多行对齐等常见 LaTeX 数学语法。

Markdown 有多种扩展方言。本项目的范围是标准 Markdown、GFM 和以上扩展；Mermaid 图、Obsidian 双链 / 嵌入、Pandoc 专用语法、MDX 组件和完整 LaTeX 文档不在本次实现中。脚本、iframe 和事件属性会被过滤。

## 3. 公式怎么写

行内公式：

```markdown
能量公式为 $E = mc^2$，分式也可以写成 \(\frac{a}{b}\)。
```

独立公式：

```markdown
$$
\mathcal{L} = -\sum_{i=1}^{N} y_i \log p_i
$$
```

也可以用 `\[` 与 `\]` 包围独立公式，或者使用标注为 `math`、`latex`、`tex` 的围栏公式块。

矩阵与多行公式：

```markdown
$$
\begin{aligned}
A &= \begin{pmatrix} a & b \\ c & d \end{pmatrix} \\
f(x) &= \frac{x^2 + 1}{\sqrt{x}}
\end{aligned}
$$
```

编辑器的「公式」按钮会插入一个可修改的独立公式。点击「预览」或「分栏」查看排版。代码块与行内代码中的 `$` 保持代码原样；表示金额时可写 `\$100`。无法解析的公式会显示红色错误内容，正文仍能继续预览。

公式样式与字体随网站打包，不依赖外部公式 CDN。草稿、导出与发布保存的仍是原始 Markdown 文本。

## 4. 在本地查看修改

打开 PowerShell，执行：

```powershell
cd C:\Users\lfyj\Liufuyingjie.github.io
npm ci
npm run dev
```

打开 <http://localhost:3000/new/> 查看写笔记页面。停止本地服务时，在终端按 `Ctrl+C`。

本次增加了公式、脚注与代码高亮依赖，因此需要重新运行 `npm ci`。

## 5. 提交并发布到 GitHub Pages

先检查并构建：

```powershell
cd C:\Users\lfyj\Liufuyingjie.github.io
npm ci
npm run check
npm run lint
npm run build
git status
```

确认 `git status` 中是本次网站修改，然后提交并推送：

```powershell
git add README.md app/globals.css app/layout.tsx components/markdown-workspace.tsx components/markdown-workspace.module.css components/new-note-form.tsx lib/markdown.ts shared/markdown.ts package.json package-lock.json tests/markdown.test.ts tests/browser/markdown-editor.spec.ts tests/browser/site.spec.ts docs/markdown-and-deploy.md
git commit -m "Improve note date input and Markdown math rendering"
git push origin main
```

接下来：

1. 打开 [仓库 Actions](https://github.com/Liufuyingjie/Liufuyingjie.github.io/actions)。
2. 查看 `Deploy Next.js to GitHub Pages` 工作流，等待 `build` 与 `deploy` 都成功。
3. 打开 [线上写笔记页面](https://liufuyingjie.github.io/new/)，按 `Ctrl+F5` 强制刷新。

仓库已有 `.github/workflows/deploy.yml`，推送到 `main` 会自动构建并发布。GitHub 的 `Settings → Pages → Build and deployment → Source` 应为 `GitHub Actions`；见 [GitHub 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

这次仅修改网站前端，无需重新部署 Cloudflare Worker。私有笔记仓库的 `CONTENT_TOKEN` 继续使用原有设置，笔记正文仍由现有流程在构建时拉取。无需提交 `out/`、`node_modules/` 或私有笔记文件。

如果推送提示远端有新提交，先运行 `git pull --rebase origin main`，解决可能出现的冲突后再次 `git push origin main`。如果 Actions 报错，先查看失败步骤；私有笔记拉取失败时，检查 `Settings → Secrets and variables → Actions` 中已有的 `CONTENT_TOKEN` 是否仍然有效。

只更新私有笔记内容时，可在 Actions 中打开工作流并点击 `Run workflow` 立即重建，否则沿用每 30 分钟自动重建的设置。
