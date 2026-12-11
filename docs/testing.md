# Grok Editor Shell — 测试与验证规范 (Testing Checklist)

## 1. 测试环境矩阵

- **操作系统**：Windows 10 / Windows 11
- **浏览器**：Google Chrome 最新稳定版 (Version 120+)
- **分辨率覆盖**：
  - 1920 × 1080 (标准桌面)
  - 2560 × 1440 (2K 高分屏，测试缩放 125% / 150%)
  - 1366 × 768 (轻薄本 / 小尺寸视口)

---

## 2. Grok 原生核心功能保全检查 (必须 100% 正常)

在 Editor Shell 开启状态下，逐项核对 Grok 原始功能：

- [ ] **登录鉴权**：用户会话正常保持，未被登出，不产生认证异常。
- [ ] **输入与文本流**：
  - [ ] 中文拼音 / 英文输入法（IME）无异常打字跳动。
  - [ ] `Shift + Enter` 换行正常。
  - [ ] `Enter` 消息发送正常。
- [ ] **流式生成**：
  - [ ] 模型逐字/逐词流式吐出时，页面保持流畅，无卡顿、无丢字。
  - [ ] 控制台未疯狂打印 `MutationObserver` 堆栈。
- [ ] **Markdown 与代码展示**：
  - [ ] 代码块高亮正常。
  - [ ] 代码块右上角“复制”按钮点击可用且能复制成功。
  - [ ] 粗体、斜体、列表、表格排版完整。
- [ ] **交互控件**：
  - [ ] 顶部/输入框底部的模型切换下拉框可正常展开并切换。
  - [ ] 附件 / 图片上传按钮可正常呼出系统文件选择框。
  - [ ] 左侧原生历史对话抽屉（若呼出）与 Shell 不产生不可解的遮挡。

---

## 3. Editor Shell 功能验证清单

### 3.1 视图与组件渲染
- [ ] **顶部菜单栏 (TopBar)**：
  - 正常渲染 "File Edit Selection View..." 经典菜单条目。
  - 居中显示当前活动文件与编辑器标识（例如 `chapter_01.md - Visual Studio Code`）。
- [ ] **活动栏 (Activity Bar)**：
  - 48px 经典宽度，深色背景，无网络加载失败的断头图（全部采用内联矢量 SVG）。
  - 点击 Explorer 图标可自由折叠/展开左侧资源管理器面板。
- [ ] **资源管理器 (Explorer)**：
  - 210px 宽度，显示 Workspace 名称（默认 `NOVEL`）。
  - 点击 `chapters` 文件夹图标可切换折叠/展开子文件。
  - 点击任一文件（如 `chapter_07.md`），顶部 Tab 标签和 `document.title` 同步变更为所选文件。
- [ ] **底部状态栏 (Status Bar)**：
  - 22px 经典状态条，正确展示分支 `main`、行号 `Ln 42, Col 18`、编码 `UTF-8`、语言模式 `Markdown`。

---

### 3.2 多主题切换验证
打开插件弹出窗 (Popup)，依次切换 4 套内置主题并检查视觉生效：
- [ ] **VSCode Light** (默认)：浅灰边栏、白色活动 Tab、深灰活动栏、VS 蓝状态栏。
- [ ] **VSCode Dark**：经典黑灰配色（#1e1e1e），文字清晰，反差柔和。
- [ ] **Notepad**：经典 Windows Notepad++ 视效，隐藏活动栏与资源管理器，状态栏为 CRLF / 纯文本计数。
- [ ] **Minimal**：极简双条外壳，无多余侧边栏，最大化 Grok 阅读区。

---

### 3.3 快捷键与屏幕隐私遮罩 (Screen Privacy Cover)
- [ ] **快捷键 `Ctrl + Shift + P`**：
  - 按下后立即弹起全屏假项目笔记（README.md / 代码块），阻挡后方对话内容。
  - 页面标题即刻伪装为 `README.md - Visual Studio Code`。
  - 再次按下快捷键或点击右上角“Exit Screen Cover”按钮，瞬间恢复。
- [ ] **快捷键 `Ctrl + Shift + E`**：
  - 按下后一键关闭 Editor Mode，外壳完全卸载，Grok 即刻还原原生外观。
  - 再次按下后外壳恢复挂载。
- [ ] **其他快捷键透传**：
  - 用户的其他所有按键操作（如 `Ctrl + C`, `Ctrl + V`, `Ctrl + A`, 方向键等）均完全不受影响。

---

### 3.4 SPA 路由跳转兼容性
- [ ] 在左侧原生历史记录中切换不同对话，观察 URL 改变。
- [ ] 页面路由切换后，Editor Shell 依然稳定驻留，标题依然保持编辑器状态，无白屏、无死循环。

---

## 4. 回归与退出测试 (Regression & Clean Rollback)

当在 Popup 中关闭 "Enable Editor Mode" 开关或按 `Ctrl+Shift+E` 时，系统必须执行彻底清理：
- [ ] DOM 中不存在残留的 `#ged-shell-host` 节点。
- [ ] `<html>` 标签上的 `data-ged-active` 等属性全部移除。
- [ ] `document.title` 还原为 Grok 原本页面标题。
- [ ] 浏览器控制台内无未捕获的 Uncaught Error。

---

## 5. Chrome App 模式脚本验证

双击运行 `scripts/launch-grok-editor.bat`：
- [ ] 自动识别 Windows 系统中已安装的 Chrome。
- [ ] 成功呼出无地址栏、无标签栏的独立桌面应用窗口。
- [ ] 正常继承用户既有的 Chrome Cookie 和登录状态。
