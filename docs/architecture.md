# Grok Editor Shell — 架构设计文档 (Architecture)

## 1. 架构总览

Grok Editor Shell 是一个基于 Chrome Manifest V3 的纯本地前端视觉外壳扩展。它在不侵入 Grok (`https://grok.com/*`) 内部 React 虚拟 DOM、不拦截网络请求、不读取 Cookie/Token 的前提下，为页面覆盖一层现代代码编辑器（如 Visual Studio Code、Notepad++）的视觉交互界面。

```text
┌────────────────────────────────────────────────────────────────────────┐
│                          Browser Window                                │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                Host Page DOM (grok.com SPA)                      │  │
│  │                                                                  │  │
│  │  - 真实 Grok 聊天输入框 (textarea / contenteditable)             │  │
│  │  - 模型选择下拉框、附件上传、历史会话列表                         │  │
│  │  - 实时流式输出渲染 (Markdown / 代码块 / 公式)                   │  │
│  │  - 保持 100% 原始交互与事件监听                                  │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                  ▲                                     │
│                                  │ (完全穿透点击与滚动)                │
│                                  │                                     │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │         Shadow DOM Host (#ged-shell-host, z: 2147483000)         │  │
│  │  pointer-events: none (根容器透明穿透)                            │  │
│  │                                                                  │  │
│  │  ┌────────────────────────────────────────────────────────────┐  │  │
│  │  │ TopBar (Menu & File Title)           pointer-events: auto  │  │  │
│  │  ├─────────────┬──────────────────────────────────────────────┤  │  │
│  │  │ ActivityBar │ Tabs Bar                                     │  │  │
│  │  │   (48px)    │                                              │  │  │
│  │  ├─────────────┴──────────────────────────────────────────────┤  │  │
│  │  │ Explorer (210px, 可折叠)                                   │  │  │
│  │  │   (Visual mock tree: chapter_01.md ...)                    │  │  │
│  │  ├────────────────────────────────────────────────────────────┤  │  │
│  │  │ StatusBar (22px, Ln/Col/Spaces/UTF-8) pointer-events: auto │  │  │
│  │  └────────────────────────────────────────────────────────────┘  │  │
│  │                                                                  │  │
│  │  ┌────────────────────────────────────────────────────────────┐  │  │
│  │  │ Privacy Cover (z: 2147483100, 按需覆盖 README.md 假页面)    │  │  │
│  │  └────────────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. 核心设计原则：低侵入式覆盖 (Low-Invasiveness)

### 为什么不修改 Grok 的 React DOM？
1. **高频更新脆弱性**：现代化 Web 框架（如 Next.js、Tailwind、React 18+）在编译后会生成动态混淆类名（例如 `.css-182738`、`.x1a2b3c`）。任何依赖内部 DOM 层级的选择器都会在官方微小迭代后立即损坏。
2. **React 协调冲突 (Reconciliation Hazard)**：如果在运行时向 React 控制的节点中增删或重新挂载节点，会导致 React 在调度 Reconciliation 或 Fiber Diff 时抛出 `NotFoundError: Node was not found` 或 `Failed to execute 'removeChild'`，从而引起整页白屏崩溃。
3. **输入法与流式更新保护**：Grok 输入框使用复杂的 IME 处理、合成事件与快捷键监听，回答区域依赖 SSE / WebSocket 高频流式输出。直接触碰这部分 DOM 会导致光标错乱、输入卡顿或文本断流。

### 我们的覆盖方案
- **无感浮层**：整个外壳挂载于自定义容器 `#ged-shell-host` 中。
- **精确穿透**：容器设置为 `pointer-events: none`，只有左侧边栏、顶部菜单条和底部状态条局部开启 `pointer-events: auto`。中间区域全部原样透传给 Grok。

---

## 3. Shadow DOM 样式隔离

为了彻底解决样式污染问题：
- Grok 的全局 CSS 不会影响扩展外壳。
- 扩展外壳的样式也不会外溢到 Grok 页面。

外壳采用 `host.attachShadow({ mode: 'open' })` 构建，基础外壳布局样式与四套主题（`vscode-light`、`vscode-dark`、`notepad`、`minimal` 的 CSS 变量）都以内嵌对象（`shell.js` 中的 `THEMES_CSS`）形式同步注入 Shadow Root，零异步加载、零对外资源暴露。主题只有一个来源：改配色改 `THEMES_CSS`。

---

## 4. 层级体系 (Z-Index Hierarchy)

| 层级名称 | z-index 设定 | 职责与作用 |
| :--- | :--- | :--- |
| **Grok 原生页面** | 默认 (0 ~ 1000) | 真实聊天、输入框、消息流、附件对话框 |
| **Editor Shell** | `2147483000` | 顶部菜单栏、活动栏、资源管理器侧边栏、状态栏 |
| **Privacy Cover** | `2147483100` | 屏幕隐私遮罩层（快捷键 Ctrl+Shift+P 调出） |
| **Popups / Dialogs** | `2147483200` | 预留层级（代码中尚未实现任何弹窗元素，仅作命名约定） |

---

## 5. Document Title 与 SPA 监听优化

### 避免流式输出性能风暴
Grok 在流式生成 Markdown 回答时，页面 DOM 每秒可能发生几十次高频微小变化。如果简单使用 `MutationObserver(document.body, { subtree: true })`，单次回话就会触发成千上万次回调，严重拖慢主线程帧率。

**优化策略**：
1. `TitleManager` **仅且只** 监听 `<head> > <title>` 标签的变化。当检测到 Grok 在 SPA 路由切换修改了标题时，轻量拦截并格式化为 `chapter_01.md - Visual Studio Code`。
2. SPA 路由检测使用 1000ms 定时器比较 `lastUrl !== location.href`，只在 URL 发生变更时执行适配校验。

---

## 6. Grok Adapter 适配模块

所有 Grok 网站特异性选择逻辑全部收敛在 `src/grok-adapter.js`：
- `findAppRoot()`：按 `#__next` -> `#root` -> `body > div` 顺序并结合视口宽高特征（`rect.width >= 0.7 * winWidth`）智能识别应用根节点。识别失败时不报错，保证降级运行。
- `applyCompactLayout()` / `removeCompactLayout()`：紧凑布局开关，默认关闭。仅在用户明确启用时才给主容器添加边缘避让 padding。
- `applyBrandMasking()` / `removeBrandMasking()`：品牌掩码开关，默认关闭。仅在用户开启时淡化 `header` / `nav` 顶部的 Logo，严禁扫描或替换正文中的任何单词。

---

## 7. 安全与隐私承诺

1. **最小权限原则**：Manifest 仅声明 `"storage"` 权限，不申请 `cookies`、`webRequest`、`scripting`、`tabs` 等高危权限。
2. **零远程代码**：所有 JS、CSS、SVG 资源均打包在扩展包内本地运行，不加载任何外部 CDN、Google Fonts 或远程脚本。
3. **零数据留存**：`chrome.storage.local` 仅持久化纯界面配置（如主题名称、活动文件名），严禁且绝不保存用户的聊天内容、Prompt、Token 或个人信息。
