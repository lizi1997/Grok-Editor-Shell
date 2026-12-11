# Grok Editor Shell

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen.svg)]()

> [English Documentation is available here (英文版说明文档)](README_EN.md)

**Grok Editor Shell** 是一款专为 `https://grok.com/*` 设计的高性能、低侵入式 Chrome Manifest V3 扩展。

它在**不触碰真实网络请求、不代理流量、不窃取凭证、不破坏 Grok 内部 React DOM** 的前提下，通过 **Shadow DOM 原生浮层** 技术，将真实 Grok 网页在视觉上包装为现代代码编辑器（如 Visual Studio Code、Notepad++ 等），兼顾工作/创作界面的专业观感与屏幕隐私保护。

---

## 🌟 核心特性

- **🛡️ 纯本地零侵入 (Zero-Invasiveness)**
  - 核心采用 `ShadowRoot` 隔离容器与 `pointer-events: none` 穿透技术。
  - 真实 Grok 消息流、Markdown、代码高亮复制、模型选择、附件上传、输入框与滚动保持 100% 原生体验与稳定性。
- **🎨 4 套经典编辑器主题**
  - **VSCode Light**（默认）：清新亮色，还原经典开发环境。
  - **VSCode Dark**：深色护眼，对比柔和。
  - **Notepad**：经典 Windows 记事本/Notepad++ 风格，隐藏多余侧边栏。
  - **Minimal**：极简双条外壳，专注长篇创作与阅读。
- **📁 虚拟工程树与活动栏 (Activity Bar & Explorer)**
  - 内置 48px 活动栏与 210px 可折叠资源管理器。
  - 点击左侧目录树文件（如 `chapter_07.md`），即刻同步更新标签页与浏览器标题，绝不干扰 Grok 正在进行的对话。
- **🏷️ 智能标题伪装 (Dynamic Title Spoofing)**
  - 实时联动标签页标题（例如：`chapter_01.md - Visual Studio Code`）。
  - 采用轻量 `<head>` 单标签观察器，坚决不在 Grok 流式输出时频繁触发扫描，无任何主线程卡顿。
- **🔒 一键屏幕隐私遮罩 (Screen Privacy Cover)**
  - 快捷键 `Ctrl + Shift + P` 瞬间呼出逼真的本地项目笔记代码层（`README.md`），在公共场合有效遮挡敏感对话。再次按下秒级恢复。
- **⚡ 纯本地极速运行，零外部依赖**
  - 无需 `npm install`，无需构建打包，开箱即用。
  - 不引入任何外部 CDN、Google Fonts 或远程脚本，绝不发起到外部服务器的网络请求。

---

## 📸 UI 效果概览

```text
┌──────────────────────────────────────────────────────────────┐
│ File Edit Selection View Go Run Terminal Help               │
├────┬───────────────┬─────────────────────────────────────────┤
│    │ EXPLORER      │ chapter_01.md                      ×   │
│ ≡  │               ├─────────────────────────────────────────┤
│    │ ▾ NOVEL       │                                         │
│ 📄 │   outline.md  │        真正的 Grok 页面内容             │
│    │   people.md   │                                         │
│ 🔎 │   world.md    │        聊天 / 小说创作区域               │
│    │ ▾ chapters    │                                         │
│ ⚙  │   01.md      │                                         │
│    │   02.md      │                                         │
│    │   07.md      │                                         │
│    │               │                                         │
├────┴───────────────┴─────────────────────────────────────────┤
│ main    Ln 42, Col 18    Spaces: 4   UTF-8   Markdown       │
└──────────────────────────────────────────────────────────────┘
```

---

## 🚀 安装指南 (两分钟快速上手)

无需配置 Node.js 环境或执行编译命令，直接以“开发者模式”加载运行：

1. 打开 Google Chrome 浏览器。
2. 在地址栏输入并访问：`chrome://extensions`。
3. 打开右上角的 **“开发者模式” (Developer mode)** 开关。
4. 点击左上角的 **“加载已解压的扩展程序” (Load unpacked)**。
5. 在弹出的目录选择框中，选择本项目根目录：`d:\2026code\GrokEditorShell`。
6. 打开或刷新 [https://grok.com/](https://grok.com/)。
7. 此时 Grok 界面已优雅地包装为 VSCode 编辑器外观！

---

## 🖥️ 独立应用模式 (Chrome App Mode)

如果您希望进一步去除浏览器的多标签栏、书签栏和 URL 地址栏，获得如同独立桌面客户端一般的极致体验：

1. 双击运行项目中的 Windows 脚本：
   ```text
   scripts\launch-grok-editor.bat
   ```
2. 脚本会自动寻找系统中的 Google Chrome，并以 `--app="https://grok.com/"` 独立窗口模式启动。
3. **安全说明**：该脚本**不新建**独立的 profile、**不清除**历史记录，直接共享您日常 Chrome 的既有登录凭据，省去重复扫码与登录操作。

---

## ⌨️ 快捷键指南

| 快捷键 | 功能说明 | 适用场景 |
| :--- | :--- | :--- |
| **`Ctrl + Shift + E`** | 切换编辑器外壳 (ON / OFF) | 一键在原生 Grok 与编辑器外观之间无缝切换 |
| **`Ctrl + Shift + P`** | 切换屏幕隐私遮罩 (Cover) | 在工位或公共场合需要快速遮挡对话内容时使用 |
| **`Esc`** | 退出隐私遮罩 | 遮罩显示时按 Esc 立即恢复 |

*注：Mac 系统上自动支持 `Command + Shift + E` 和 `Command + Shift + P`。*

---

## ⚙️ 弹出面板设置 (Popup Settings)

点击 Chrome 工具栏右上角插件图标，可呼出控制面板：

- **Enable Editor Mode**：全局开启/关闭外壳。
- **Theme**：切换 4 款预置主题（VSCode Light / VSCode Dark / Notepad / Minimal）。
- **Workspace**：自定义左侧资源管理器的工作区名称（默认为 `NOVEL`，可修改为 `MY-PROJECT`、`backend` 等）。
- **Workspace preset**：一键切换小说 / 后端 / 论文 / 会议四套工作区预设（文件树、活动文件、主题与状态栏文案打包切换），或选“自定义”后在下方文本框按每行一个文件编辑文件列表。
- **Active file**：当前活动文件名。
- **Explorer**：控制左侧资源管理器侧边栏的显示/隐藏。
- **Compact layout**：紧凑布局模式（可选微调底层 Grok 边缘避让）。
- **Hide site branding**：品牌掩码（可选弱化顶部网站 Logo）。
- **Screen Privacy**：选择隐私遮罩的伪装样式（README 笔记 / 代码评审 Diff / 电子表格 / 视频会议），并一键显示/隐藏遮罩。独立窗口模式下外壳顶栏还会出现一组窗口按钮，点击即呼出遮罩。

---

## 📂 项目结构

```text
grok-editor-shell/
│
├── manifest.json              # Chrome 扩展 MV3 配置文件
├── README.md                  # 用户使用与配置说明
├── LICENSE                    # MIT 开源许可证
│
├── assets/                    # 本地图标与矢量资源
│   ├── icon-16.png            # 16x16 扩展图标
│   ├── icon-48.png            # 48x48 扩展图标
│   ├── icon-128.png           # 128x128 扩展图标
│   ├── app-icon.ico           # 桌面快捷方式图标
│   └── icons.svg              # 矢量图标集合
│
├── src/                       # 核心业务逻辑
│   ├── settings.js            # chrome.storage.local 持久化与监听
│   ├── title-manager.js       # 网页标题智能伪装与轻量监听
│   ├── grok-adapter.js        # Grok 网站特异性 DOM 适配与避让
│   ├── shell.js               # Shadow DOM 外壳渲染与交互控制（四套主题内嵌于 THEMES_CSS）
│   ├── content.js             # 内容脚本主入口、快捷键与 SPA 监控
│   └── page.css               # 宿主页面微调样式
│
├── popup/                     # 扩展弹窗控制台
│   ├── popup.html             # 弹窗结构
│   ├── popup.css              # 弹窗样式
│   └── popup.js               # 弹窗交互与设置写入
│
├── scripts/                   # 启动与辅助工具
│   ├── launch-grok-editor.bat # Chrome App Mode 启动脚本
│   ├── generate-icons.js      # 离线图标生成工具
│   ├── verify-all.js          # 静态验证脚本（node scripts/verify-all.js）
│   ├── create-shortcut.*      # 桌面快捷方式创建器（js/ps1/vbs）
│   └── package-zip.js         # 扩展 zip 打包脚本
│
└── AGENTS.md                  # 仓库开发指南
```

---

## 🔒 安全合规与隐私声明

本项目严格恪守前端安全与权限最小化原则：

1. **绝对权限最小化**：Manifest 仅声明 `"storage"` 本地配置存储权限。
2. **严禁并绝无任何恶意行为**：
   - ❌ 不读取、保存或上传 Cookie / Token。
   - ❌ 不拦截、篡改或代理任何网络请求。
   - ❌ 不监控、记录或外传任何聊天对话或个人 Prompt。
   - ❌ 不收集任何遥测或用户行为分析数据。
3. **关于网络监管的明确说明**：
   - 本扩展**仅作为本地浏览器渲染层的视觉遮罩工具**。
   - 本扩展**无法也不会**绕过或隐蔽任何底层网络监控，包括但不限于：企业网络防火墙、DNS 解析记录、公司网关代理、EDR 端点行为监测或域控策略。

---

## 🛠️ 维护与适配指引 (Adapter Guide)

若未来 Grok 网站发生前端大版本重构，所有网站兼容性代码均已统一收敛至：

```text
src/grok-adapter.js
```

维护者只需检查该文件中的 `findAppRoot()` 探测逻辑，即可完成全版本兼容，而无需改动任何核心外壳组件。

---

## 📄 开源许可证

本项目基于 [MIT License](LICENSE) 协议发布，欢迎自由修改与使用。
