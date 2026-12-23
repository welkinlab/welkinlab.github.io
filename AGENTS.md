# Project Positioning & Tech Stack Constraints

本文件为 `welkinlab.github.io` 仓库的技术栈定位与工程约束。所有后续页面调整、功能开发与协作修改（包括 AI Agent）均需遵守以下边界。

## 1. 仓库定位与边界

- **线上地址**：`https://welkinlab.github.io/`（GitHub Pages User Site，直接由 `main` 分支根目录部署）。
- **站点职责**：仅承载 WelkinLab / 伍肆的个人品牌主页、精选作品入口、产品思考与动态索引。
- **产品站解耦**：独立产品官网各自维护在对应仓库的 `gh-pages` 分支（例如 `ProjTidy` 位于 `welkinlab/projtidy`，挂载于 `/projtidy/`），**禁止将独立产品站源码放回本仓库**。

## 2. 技术栈定位（零构建原生静态栈）

为保持 GitHub Pages `git push` 即上线、首屏秒开、长期零维护成本，本仓库锁定为 **Zero-Build Native Static Stack**：

| 层级 | 约定方案 | 位置 |
| --- | --- | --- |
| 结构 | 语义化 HTML5 | `index.html` |
| 样式 | 原生 CSS3（CSS Variables / Grid / Flexbox / `clamp()` / `scroll-snap`） | `assets/style.css` |
| 交互 | 原生 ES6+ JavaScript（IIFE 封装，`<script defer>`，零第三方运行时） | `assets/app.js` |
| 托管 | GitHub Pages 根目录直出 + `.nojekyll` | 仓库根目录 |

### 明确禁止（Hard Constraints）

1. **禁止引入框架与构建工具链**：不引入 React、Vue、Next.js、Astro、Vite、Webpack、Tailwind CSS、Sass/PostCSS 等；不新增 `package.json`、`node_modules/`、`dist/` 或需要编译的 GitHub Actions 流水线。
2. **禁止引入第三方运行时 JS**：不通过 CDN 或本地引入 jQuery、GSAP、fullPage.js、埋点分析脚本等外部脚本。
3. **禁止依赖服务端能力**：纯静态托管，不引入后端接口或 SSR；客户端状态仅允许轻量 `localStorage`（如语言偏好）。
4. **禁止删除 `.nojekyll`**：确保 GitHub Pages 按原始静态文件直出，不触发 Jekyll 编译。

## 3. GitHub Pages 交付与资源规范

- **路径规范**：站内资源一律使用相对路径（`./assets/...`），保证本地 `http.server` 与线上根域名行为一致；仅 `og:url`、`og:image` 等社交元数据使用 `https://welkinlab.github.io/...` 绝对地址。
- **缓存控制**：修改 `assets/style.css` 或 `assets/app.js` 后，发布前同步递增 `index.html` 中的 `?v=<n>` 查询版本号，防止 GitHub Pages / 浏览器强缓存导致样式与脚本不同步。
- **字体策略**：允许按需引入少量 Google Fonts（必须带 `preconnect` 与 `display=swap`），且 `font-family` 必须配置完整的 macOS / 中文系统字体兜底栈，保证国内网络或离线环境不阻塞、不白屏。
- **资源体积**：图标与轻装饰优先使用 SVG；位图资源需压缩至 KB 级；禁止提交未被引用的大体积媒体文件到仓库。

## 4. 交互、双语与质量约定

- **中英双语（i18n）**：统一使用 `data-zh` / `data-en`（无障碍标签使用 `data-zh-label` / `data-en-label`），状态保存在 `localStorage['welkinlab_lang']`，默认中文（`zh`）。新增或修改可见文案必须同步维护中英文双份。
- **整屏滚动与降级**：桌面端（`> 860px`）保留整屏吸附滚动体验（含触控板惯性过滤、键盘翻屏与侧边分屏指示器）；移动端（`<= 860px`）及系统开启 `prefers-reduced-motion: reduce` 时自动回退为自然流式滚动。
- **安全与可访问性**：外链统一带 `target="_blank" rel="noopener noreferrer"`；交互控件保留完整语义与 `aria-*` 属性。
- **提交前自检**：
  - `python3 -m http.server 4173` 本地预览验证桌面端与移动端无横向溢出；
  - `node --check assets/app.js` 语法检查通过；
  - 确认中英文切换、分类筛选与整屏滚动正常；
  - 确认 `index.html` 静态资源版本号 `?v=` 已同步更新。
