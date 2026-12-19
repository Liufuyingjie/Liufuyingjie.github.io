# Markdown 写笔记与重新部署

首页显示论文原题、中文题目、发表时间、领域和期刊或会议。点击领域可以筛选记录。详情页使用相同底色，首页的波浪和浮动效果不会跟随进入正文。

## 1. 日期直接填写

在「发布日期」中输入 `YYYY-MM-DD`，例如 `2026-12-07`。不再弹出日期选择器，也可以留空。

旧笔记只记录了发表年份时，首页会显示年份。新笔记没有填写发表时间时，首页会隐藏时间。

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

## 4. 本地预览与检查

在 PowerShell 中进入网站仓库，使用 Node.js 22.12 或更高版本。

```powershell
Set-Location "C:\Users\lfyj\Liufuyingjie.github.io"
npm ci
npm run dev
```

打开 [本地首页](http://localhost:3000/) 或 [写笔记](http://localhost:3000/new/)。按 `Ctrl+C` 停止服务。

笔记存放在私有仓库 `Liufuyingjie/blog-content`。如果本地没有 `content/papers/*.md`，首页会显示“还没有记录”。这不影响线上部署。GitHub Actions 会在构建时自动拉取笔记。

如需在本地复核，停止开发服务后执行以下命令。

```powershell
npm run check
npm run lint
npm run build
```

## 5. 重新发布到 GitHub Pages

这次只更新网站。无需重新部署 Cloudflare Worker，也无需提交 `out/`、`node_modules/` 或私有笔记。

```powershell
Set-Location "C:\Users\lfyj\Liufuyingjie.github.io"
git status --short --branch
git diff --stat
```

确认当前分支为 `main`，列出的改动都属于本次更新，再执行以下命令。首次发布浮动图片时务必提交 `public/images/notes-gallery.webp`，仅用 `git add -u` 会漏掉新文件。

```powershell
git add -u -- app components lib tests docs
git add -- public/images/notes-gallery.webp
git commit -m "Add floating photos and translucent panels to the notes site"
git push origin main
```

1. 打开 [Deploy Next.js to GitHub Pages](https://github.com/Liufuyingjie/Liufuyingjie.github.io/actions/workflows/deploy.yml)，选择刚推送的提交。
2. 等待 `build` 和 `deploy` 都成功，再打开 [线上首页](https://liufuyingjie.github.io/)，按 `Ctrl+F5` 强制刷新。
3. 在桌面端把鼠标移到一张图片上，确认只有该图片放大，移开后恢复浮动。手机会根据屏幕宽度精简图片，详情页保持静态。系统开启“减少动态效果”时首页也会停止浮动。

若推送被拒绝且提示远端有新提交，先运行 `git pull --rebase origin main`，解决可能出现的冲突后重新推送。如构建失败，请查看 Actions 的失败步骤。若停在 `Checkout private notes`，检查仓库 `Settings → Secrets and variables → Actions` 中的 `CONTENT_TOKEN` 是否仍可读取私有笔记。

以后只改笔记内容时，可在上述工作流页面选择 **Run workflow** 立即重建，也可等待每 30 分钟一次的定时构建。网站代码有改动时，仍需先提交并推送代码。
