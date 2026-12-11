# Grok Editor Shell — 仓库指南

## 本质与运行方式

- 零依赖 Chrome Manifest V3 扩展：把 `grok.com` 视觉伪装成代码编辑器（VS Code / Notepad / Minimal）。**没有 build、没有 `package.json`、没有后台 Service Worker、没有测试框架。**
- 运行：`chrome://extensions` → 开发者模式 → 加载已解压的扩展程序 → 选仓库根目录 → 打开 `https://grok.com/`。外壳默认关闭（`src/settings.js` 的 `enabled: false`），靠弹窗或 `Ctrl+Shift+E` 开启；独立窗口模式下可自动开启（`autoStandalone`）。注意显式关闭（弹窗开关或快捷键）会同时写 `autoStandalone: false`，否则派生状态会把外壳重新拉起。
- 本目录是 git 仓库，`main` 跟踪私有远程 `origin`（`lizi1997/Grok-Editor-Shell`，推送已配好凭据）。GitHub Actions 有两个 workflow：push/PR 时跑 `verify-all.js` + 语法检查（`.github/workflows/verify.yml`），推 `v*.*.*` 标签时打包 zip 发 Release（`release.yml` + `scripts/package-zip.js`）。本机没装 `gh` CLI，查 Actions 结果去仓库网页的 Actions 页。
- 唯一权限是 `storage`（见 `manifest.json`）；与内容脚本/弹窗通信完全靠 `chrome.storage.local`，**没有消息 API、没有后台中转**。

## 结构与入口（按此顺序读）

1. `manifest.json` — 决定注入顺序（不可乱改）：`settings.js → title-manager.js → grok-adapter.js → shell.js → content.js`，`run_at: document_end`，第二个样式是 `src/page.css`。
2. `src/content.js` — 编排者：加载设置，绑定快捷键（捕获阶段；`Ctrl/Cmd+Shift+E` 开关外壳，`Ctrl+Shift+P` 开关隐私遮罩），订阅存储变化，1 秒轮询 SPA URL。`applyCurrentState()` 是唯一的挂载/卸载决策点。
3. `src/settings.js` — 共享状态模式 `DEFAULT_SETTINGS` 及存取/监听；同时被弹窗复用（`popup/popup.html` 末尾以 `<script src="../src/settings.js">` 引入，它不在 manifest 的 content_scripts 里）。
4. `src/shell.js` — `EditorShell`：构造 `#ged-shell-host`，`attachShadow({mode:'open'})`，渲染菜单栏/活动栏/资源管理器/标签页/状态栏/隐私遮罩。**点中央 Grok 区域不会触发任何外壳逻辑**——容器 `pointer-events: none`，仅边框条 `pointer-events: auto`。
5. `src/title-manager.js` — 标题与 favicon 伪装。
6. `src/grok-adapter.js` + `src/page.css` — 仅有的 Grok 适配代码：探测应用根、给 `<html>` 写 `data-ged-*` 属性；`page.css` 只在 `html[data-ged-active="true"]` 时加避让内边距并隐藏原生顶栏/侧栏。内边距只加在被标记的根元素上（`:not(:has(...)) main` 仅作无根标记时的兜底），不要同时给根和嵌套的 `main` 加。

脚本全是经典 IIFE，按顺序定义 `window.Ged*` 单例（并设 `module.exports`）；`content.js` 在依赖未就绪时会每 100ms 重试 `init()`（最多 50 次后放弃）。别改成 ES Module 风格。

## 状态流（最重要心智模型）

```text
弹窗 / 外壳按钮 / 快捷键
  → GedSettings.saveSettings() 写 chrome.storage.local
  → onChanged 到达 content.js（及打开中的弹窗）
  → applyCurrentState() → shell.mount/updateSettings + title + adapter
  → shell render()+bindEvents() 重渲染
```

关闭时必须完整回滚：卸载 Shadow Host、清除全部 `data-ged-*` 属性、还原原标题/favicon。

## 硬约束与易踩的坑

- **低侵入是不变量。** 不得修改 Grok 的 React DOM、输入框、消息流，不得拦截请求/读取 Cookie/Token。`scripts/verify-all.js` 会对 `eval(`、`chrome.cookies`、`webRequest`、CDN 外链直接报错。
- **主题只有一个来源：`src/shell.js` 内嵌的 `THEMES_CSS` 对象**，同步注入 Shadow Root（没有 `themes/` 目录，不要再造第二份拷贝；任何文档若与此冲突以代码为准）。
- **标题监听只能盯 `<title>` 元素**（`title-manager.js` 的 MutationObserver），绝不能扩到 `body`——Grok 流式输出时那会引发监听风暴；且改标题要有 `isApplying` 防回环。
- **资源管理器是假数据，但可配置**：文件列表来自设置 `explorerFiles`（`settings.js` 的四套 `WORKSPACE_PRESETS` 或用户自定义，一行一个，允许一个文件夹前缀如 `src/orders.ts`，外壳按前缀分组渲染）；为空时回退到 `shell.js` 的内置 `EXPLORER_DATA`（NOVEL）。点击文件只把基名写入 `activeFile`、联动标签文案与页标题，不跳转 Grok。文件名一律经 `escapeHtml` 再进 `innerHTML`。
- **渲染是 `render()` 全量重建 + `bindEvents()` 重新绑定的模式**（如 `setActiveFile`/`toggleExplorer`）。新增交互元素时必须在 `bindEvents()` 里绑定，否则重渲染后失效。
- **双语有两套实现**：弹窗在 `popup.js` 的 `I18N` 字典（HTML 用 `data-i18n` 键，`verify-all.js` 会校验每个键都有翻译）；外壳在 `shell.js` 模板里的 `isZh` 三元表达式。改文案时两套都要看。
- **新增设置项要改四处**：`DEFAULT_SETTINGS`、`popup.html` 控件 + `popup.js` 接线与翻译、`content.js`/`shell.js`/`grok-adapter.js` 的消费端。

## 命令

```powershell
node scripts/verify-all.js        # 唯一的自动化验证（见下）
node scripts/package-zip.js       # 打包扩展 zip 到 dist/（白名单: manifest/src/popup/assets）
node scripts/generate-icons.js    # 用纯 JS 重写 assets/icon-{16,48,128}.png
node scripts/create-shortcut.js   # 在桌面创建 “Visual Studio Code (Grok).lnk”（根目录中文名 .bat 是它的包装器）
scripts\launch-grok-editor.bat   # 以 --app 独立窗口模式启动 grok.com（共享日常 Chrome 登录态）
```

## 验证注意事项

- `scripts/verify-all.js` 只做静态审计：manifest 权限、版本号（`manifest.json` 与弹窗回退文案须一致）、图标/脚本存在、弹窗 i18n 键完整性、禁用词扫描、文档存在；标题逻辑直接 `require` 真实 `title-manager.js` 测试。它不覆盖任何浏览器行为，布局类问题仍需手工验。改版本号只改 `manifest.json` 与 `popup/popup.html` 的回退文案。
- 功能正确性靠手工清单：重点验开启状态下输入法（IME）打字、`Shift+Enter`/`Enter`、流式输出、Markdown 代码复制、模型/附件控件，以及关闭后的完整回滚。
