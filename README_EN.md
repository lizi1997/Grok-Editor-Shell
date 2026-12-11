# Grok Editor Shell

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen.svg)]()

> [中文版说明文档请点击此处 (Chinese Version)](README.md)

**Grok Editor Shell** is a high-performance, non-invasive Chrome Manifest V3 extension designed exclusively for `https://grok.com/*`.

Without touching network requests, proxying traffic, reading credentials/cookies, or altering Grok's internal React DOM, it visually wraps the real Grok web app into an authentic modern code editor interface (Visual Studio Code, Notepad++, etc.) via native **Shadow DOM overlays** — combining a professional developer aesthetic with instantaneous on-screen privacy protection.

---

## 🌟 Key Highlights

- **🛡️ 100% Local & Non-Invasive (Zero-Invasiveness)**
  - Core overlay is isolated inside a `ShadowRoot` host with `pointer-events: none` transparent container pass-through.
  - Native Grok streaming responses, Markdown formatting, code copy buttons, model selectors, attachment uploads, input areas, and scrolling retain 100% original functionality and responsiveness.
- **🌐 Built-in Bilingual Support (中 / EN)**
  - Toggle between English and Chinese interface labels directly from the extension popup with one click.
- **🎨 4 Classic Editor Themes**
  - **VSCode Light** (Default): Crisp light theme reproducing classic VS Code.
  - **VSCode Dark**: Gentle contrast dark mode for night work.
  - **Notepad**: Classic Windows Notepad++ aesthetic, hiding sidebars for clean drafting.
  - **Minimal**: Ultra-clean distraction-free header & footer bars.
- **📁 Visual Workspace Tree & Activity Bar**
  - Integrated 48px Activity Bar and 210px collapsible Explorer panel.
  - Clicking mock files (e.g. `chapter_07.md`) instantly updates tabs and browser titles without interrupting ongoing chats.
- **🏷️ Intelligent Title Camouflage (Title Spoofing)**
  - Syncs the browser tab title to `${activeFile} - Visual Studio Code`.
  - Uses an ultra-lightweight observer targeting only `<head> > <title>`, completely avoiding DOM mutation storms during token streaming.
- **🔒 Instant Screen Privacy Cover**
  - Shortcut `Ctrl + Shift + P` immediately pops up a realistic mock project notes / code overlay (`README.md`) to guard against glance snooping in public or office environments. Press again to restore instantly.
- **⚡ Pure Offline Standard Code, Zero Dependencies**
  - No `npm install`, no build pipelines, no Node compilation needed.
  - Zero external CDN links, zero Google Fonts, zero remote scripts.

---

## 📸 UI Layout

```text
┌──────────────────────────────────────────────────────────────┐
│ File Edit Selection View Go Run Terminal Help               │
├────┬───────────────┬─────────────────────────────────────────┤
│    │ EXPLORER      │ chapter_01.md                      ×   │
│ ≡  │               ├─────────────────────────────────────────┤
│    │ ▾ NOVEL       │                                         │
│ 📄 │   outline.md  │          Real Grok Web Content          │
│    │   people.md   │                                         │
│ 🔎 │   world.md    │        Chat / Novel Writing Area        │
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

## 🚀 Quick Installation Guide

1. Open Google Chrome.
2. Navigate to `chrome://extensions`.
3. Enable **"Developer mode"** in the top-right corner.
4. Click **"Load unpacked"** in the top-left corner.
5. Select the project directory: `d:\2026code\GrokEditorShell`.
6. Open or refresh [https://grok.com/](https://grok.com/).
7. The editor shell is now active!

---

## 🖥️ Chrome App Mode (Standalone Window)

If you prefer a standalone desktop window without browser URL bars, tabs, or bookmarks:

1. Double-click the Windows batch script:
   ```text
   scripts\launch-grok-editor.bat
   ```
2. The script automatically detects Chrome on your system and runs `chrome.exe --app="https://grok.com/"`.
3. **Safety Note**: This mode shares your existing Chrome cookies and login sessions without creating new profiles or deleting data.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Function | Description |
| :--- | :--- | :--- |
| **`Ctrl + Shift + E`** | **Toggle Editor Mode** | Seamlessly switch between native Grok and the editor shell |
| **`Ctrl + Shift + P`** | **Toggle Privacy Cover** | Instantly overlay fake project notes (`README.md`) on screen |
| **`Esc`** | **Exit Privacy Cover** | Dismiss the cover immediately while it is shown |

*(On macOS, `Command + Shift + E` and `Command + Shift + P` are automatically mapped.)*

---

## ⚙️ Popup Settings Panel

Click the extension icon in the Chrome toolbar to configure:
- **Language Switcher (`[ 中 | EN ]`)**: Instantly toggle between English and Chinese UI.
- **Enable Editor Mode**: Master on/off switch.
- **Theme**: Choose between VSCode Light, VSCode Dark, Notepad, Minimal.
- **Workspace**: Customize the visual workspace directory title (e.g. `NOVEL`, `MY-PROJECT`).
- **Workspace preset**: One-click profiles for Novel / Backend / Thesis / Meeting (file tree, active file, theme and status text switch together), or pick Custom and edit the file list (one file per line).
- **Active file**: Set the active filename shown in tab and title bar.
- **Explorer**: Toggle the left sidebar explorer visibility.
- **Compact layout**: Optional viewport offset adjustment.
- **Hide site branding**: Optional subtle dimming of top Grok logos.
- **Screen Privacy**: Choose the cover disguise (README notes / Code review diff / Spreadsheet / Video meeting) and toggle it. In standalone windows the shell top bar also shows window buttons that summon the cover.

---

## 📂 Project Structure

```text
grok-editor-shell/
├── manifest.json              # Chrome Extension MV3 Manifest
├── README.md                  # Chinese User Guide
├── README_EN.md               # English User Guide
├── LICENSE                    # MIT License
├── assets/                    # Offline Icons & SVG Assets
├── src/                       # Core Extension Modules
│   ├── settings.js            # chrome.storage.local Manager
│   ├── title-manager.js       # Dynamic Tab Title Camouflage
│   ├── grok-adapter.js        # Grok DOM Adapter & Safe Root Detection
│   ├── shell.js               # Shadow DOM Shell & Layout (4 themes embedded in THEMES_CSS)
│   ├── content.js             # Content Script Orchestrator & Shortcuts
│   └── page.css               # Minimal Scoped Host Page Styles
├── popup/                     # Toolbar Popup Controller
├── scripts/                   # Standalone Launchers, Shortcut Creators & verify-all.js
└── AGENTS.md                  # Repository developer guide
```

---

## 🔒 Security & Privacy Commitments

1. **Permission Minimization**: Only declares `"storage"` in Manifest V3.
2. **Zero Malicious Behavior**:
   - ❌ Never reads, stores, or transmits cookies or authentication tokens.
   - ❌ Never intercepts, modifies, or proxies network requests.
   - ❌ Never monitors, logs, or exports chat prompts or model completions.
   - ❌ Never includes analytics or telemetry trackers.
3. **Network Transparency Notice**:
   - This extension is strictly a **local browser rendering camouflage tool**.
   - It **does not and cannot** bypass enterprise firewalls, corporate proxy logs, DNS query logging, or endpoint EDR surveillance.

---

## 📄 License

Released under the [MIT License](LICENSE).
