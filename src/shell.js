/**
 * Grok Editor Shell - Shadow DOM Overlay Shell
 * Renders TopBar, ActivityBar, Explorer, Tabs, StatusBar, and Privacy Cover
 * Isolated in ShadowRoot with pointer-events: none on container and pointer-events: auto on controls
 */

(function () {
  'use strict';

  // Embedded SVG Icons for 100% offline self-containment
  const SVG_ICONS = {
    vscode: '<svg viewBox="0 0 100 100" fill="none"><path d="M96.5 10.8L75.9.9c-2.4-1.2-5.2-.7-7.1 1.2L1.3 63.6c-1.8 1.6-1.8 4.5 0 6.1l5.5 5c1.5 1.4 3.7 1.5 5.3.2L93.4 13.4c2.7-2.1 6.6-.1 6.6 3.3v-.3c0-2.4-1.4-4.6-3.5-5.6z" fill="#0065a9"/><path d="M96.5 89.2L75.9 99.1c-2.4 1.2-5.2.7-7.1-1.2L1.3 36.4c-1.8-1.6-1.8-4.5 0-6.1l5.5-5c1.5-1.4 3.7-1.5 5.3-.2l81.3 61.6c2.7 2.1 6.6.1 6.6-3.3v.2c0 2.4-1.4 4.6-3.5 5.6z" fill="#007acc"/><path d="M75 27.3L45.1 50 75 72.7V27.3z" fill="#1f9cf0"/></svg>',
    notepad: '<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="3" width="16" height="18" rx="2" fill="#0078d7"/><rect x="7" y="5" width="11" height="14" rx="1" fill="#ffffff"/><line x1="9" y1="8" x2="16" y2="8" stroke="#0078d7" stroke-width="1"/><line x1="9" y1="11" x2="16" y2="11" stroke="#0078d7" stroke-width="1"/><line x1="9" y1="14" x2="14" y2="14" stroke="#0078d7" stroke-width="1"/><circle cx="5.5" cy="6" r="0.8" fill="#ffffff"/><circle cx="5.5" cy="10" r="0.8" fill="#ffffff"/><circle cx="5.5" cy="14" r="0.8" fill="#ffffff"/><circle cx="5.5" cy="18" r="0.8" fill="#ffffff"/><path d="M16 19l4-4 1.5 1.5-4 4z" fill="#ffb900"/><path d="M15 20l1-1-1-1z" fill="#e81123"/></svg>',
    minimal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    explorer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 2H8.6c-.8 0-1.5.7-1.5 1.5V17c0 .8.7 1.5 1.5 1.5h9.8c.8 0 1.5-.7 1.5-1.5V6.9L15.5 2z"></path><path d="M15 2v5h5"></path><path d="M4.5 6.5C3.7 6.5 3 7.2 3 8v12.5c0 .8.7 1.5 1.5 1.5h9.8c.8 0 1.5-.7 1.5-1.5"></path></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
    git: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M18 15V9a9 9 0 0 0-9-9"></path><path d="M6 9v6"></path></svg>',
    extensions: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>',
    fileMd: '<svg viewBox="0 0 24 24" fill="none"><rect x="2" y="4" width="20" height="16" rx="2" stroke="#42a5f5" stroke-width="2" fill="none"/><path d="M6 15V9l3 3 3-3v6" stroke="#42a5f5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 12l-2 3-2-3" stroke="#42a5f5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 9v5" stroke="#42a5f5" stroke-width="1.8" stroke-linecap="round"/></svg>',
    fileTxt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line></svg>',
    fileClean: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
    windowMin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    windowMax: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="14" height="14" rx="1"></rect></svg>',
    windowClose: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
  };

  // Static Visual Explorer File Tree Definition
  const EXPLORER_DATA = {
    chaptersFolder: 'chapters',
    chapters: [
      'chapter_01.md',
      'chapter_02.md',
      'chapter_03.md',
      'chapter_07.md'
    ],
    rootFiles: [
      'outline.md',
      'characters.md',
      'world.md',
      'timeline.md',
      'notes.md'
    ]
  };

  // Embedded themes CSS variables for 100% offline synchronous loading
  const THEMES_CSS = {
    'vscode-light': `
      :host {
        --ged-font-family: Consolas, "Cascadia Code", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
        --ged-font-size: 13px;
        --ged-font-size-sm: 11px;
        --ged-line-height: 1.4;

        --ged-topbar-bg: #dddddd;
        --ged-topbar-fg: #333333;
        --ged-topbar-border: #cccccc;
        --ged-menu-hover-bg: #c8c8c8;

        --ged-activity-bg: #2c2c2c;
        --ged-activity-fg: #999999;
        --ged-activity-active-fg: #ffffff;
        --ged-activity-active-bg: #2c2c2c;
        --ged-activity-active-bar: #007acc;

        --ged-sidebar-bg: #f3f3f3;
        --ged-sidebar-fg: #333333;
        --ged-sidebar-border: #e5e5e5;
        --ged-sidebar-header-fg: #6f6f6f;
        --ged-sidebar-item-hover: #e8e8e8;
        --ged-sidebar-item-active: #e4e6f1;
        --ged-sidebar-item-active-fg: #007acc;

        --ged-tab-bar-bg: #ececec;
        --ged-tab-bar-border: #dddddd;
        --ged-tab-bg: #ececec;
        --ged-tab-fg: #666666;
        --ged-tab-active-bg: #ffffff;
        --ged-tab-active-fg: #333333;
        --ged-tab-active-border: #007acc;

        --ged-statusbar-bg: #007acc;
        --ged-statusbar-fg: #ffffff;
        --ged-statusbar-hover: #1f8ad2;

        --ged-cover-bg: #ffffff;
        --ged-cover-fg: #24292f;
        --ged-cover-border: #d0d7de;
        --ged-cover-code-bg: #f6f8fa;

        --ged-badge-bg: #007acc;
        --ged-badge-fg: #ffffff;
      }
    `,
    'vscode-dark': `
      :host {
        --ged-font-family: Consolas, "Cascadia Code", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
        --ged-font-size: 13px;
        --ged-font-size-sm: 11px;
        --ged-line-height: 1.4;

        --ged-topbar-bg: #323233;
        --ged-topbar-fg: #cccccc;
        --ged-topbar-border: #252526;
        --ged-menu-hover-bg: #454545;

        --ged-activity-bg: #333333;
        --ged-activity-fg: #858585;
        --ged-activity-active-fg: #ffffff;
        --ged-activity-active-bg: #252526;
        --ged-activity-active-bar: #ffffff;

        --ged-sidebar-bg: #252526;
        --ged-sidebar-fg: #cccccc;
        --ged-sidebar-border: #1e1e1e;
        --ged-sidebar-header-fg: #bbbbbb;
        --ged-sidebar-item-hover: #2a2d2e;
        --ged-sidebar-item-active: #37373d;
        --ged-sidebar-item-active-fg: #ffffff;

        --ged-tab-bar-bg: #252526;
        --ged-tab-bar-border: #1e1e1e;
        --ged-tab-bg: #2d2d2d;
        --ged-tab-fg: #969696;
        --ged-tab-active-bg: #1e1e1e;
        --ged-tab-active-fg: #ffffff;
        --ged-tab-active-border: #007acc;

        --ged-statusbar-bg: #007acc;
        --ged-statusbar-fg: #ffffff;
        --ged-statusbar-hover: #1f8ad2;

        --ged-cover-bg: #1e1e1e;
        --ged-cover-fg: #d4d4d4;
        --ged-cover-border: #3c3c3c;
        --ged-cover-code-bg: #2d2d2d;

        --ged-badge-bg: #0e639c;
        --ged-badge-fg: #ffffff;
      }
    `,
    'notepad': `
      :host {
        --ged-font-family: "Segoe UI", Arial, sans-serif;
        --ged-mono-font: Consolas, "Courier New", monospace;
        --ged-font-size: 12px;
        --ged-font-size-sm: 11px;
        --ged-line-height: 1.4;

        --ged-topbar-bg: #f0f0f0;
        --ged-topbar-fg: #000000;
        --ged-topbar-border: #d0d0d0;
        --ged-menu-hover-bg: #e5f1fb;

        --ged-activity-bg: transparent;
        --ged-activity-fg: transparent;
        --ged-activity-active-fg: transparent;
        --ged-activity-active-bg: transparent;
        --ged-activity-active-bar: transparent;

        --ged-sidebar-bg: transparent;
        --ged-sidebar-fg: transparent;
        --ged-sidebar-border: transparent;
        --ged-sidebar-header-fg: transparent;
        --ged-sidebar-item-hover: transparent;
        --ged-sidebar-item-active: transparent;
        --ged-sidebar-item-active-fg: transparent;

        --ged-tab-bar-bg: #e1e4e8;
        --ged-tab-bar-border: #b5b5b5;
        --ged-tab-bg: #d4d7db;
        --ged-tab-fg: #333333;
        --ged-tab-active-bg: #ffffff;
        --ged-tab-active-fg: #000000;
        --ged-tab-active-border: #b5b5b5;

        --ged-statusbar-bg: #f0f0f0;
        --ged-statusbar-fg: #000000;
        --ged-statusbar-hover: #e5e5e5;

        --ged-cover-bg: #ffffff;
        --ged-cover-fg: #000000;
        --ged-cover-border: #c0c0c0;
        --ged-cover-code-bg: #f7f7f7;

        --ged-badge-bg: #808080;
        --ged-badge-fg: #ffffff;
      }
      :host .ged-activity-bar,
      :host .ged-explorer-panel {
        display: none !important;
      }
      :host .ged-main-container,
      :host .ged-tabs-bar {
        left: 0 !important;
      }
    `,
    'minimal': `
      :host {
        --ged-font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        --ged-mono-font: Consolas, "Cascadia Code", monospace;
        --ged-font-size: 12px;
        --ged-font-size-sm: 11px;
        --ged-line-height: 1.4;

        --ged-topbar-bg: #181818;
        --ged-topbar-fg: #888888;
        --ged-topbar-border: #282828;
        --ged-menu-hover-bg: #222222;

        --ged-activity-bg: transparent;
        --ged-activity-fg: transparent;
        --ged-activity-active-fg: transparent;
        --ged-activity-active-bg: transparent;
        --ged-activity-active-bar: transparent;

        --ged-sidebar-bg: transparent;
        --ged-sidebar-fg: transparent;
        --ged-sidebar-border: transparent;
        --ged-sidebar-header-fg: transparent;
        --ged-sidebar-item-hover: transparent;
        --ged-sidebar-item-active: transparent;
        --ged-sidebar-item-active-fg: transparent;

        --ged-tab-bar-bg: #181818;
        --ged-tab-bar-border: #282828;
        --ged-tab-bg: #181818;
        --ged-tab-fg: #666666;
        --ged-tab-active-bg: #222222;
        --ged-tab-active-fg: #ffffff;
        --ged-tab-active-border: #555555;

        --ged-statusbar-bg: #141414;
        --ged-statusbar-fg: #777777;
        --ged-statusbar-hover: #222222;

        --ged-cover-bg: #161616;
        --ged-cover-fg: #cccccc;
        --ged-cover-border: #2e2e2e;
        --ged-cover-code-bg: #1f1f1f;

        --ged-badge-bg: #444444;
        --ged-badge-fg: #ffffff;
      }
      :host .ged-activity-bar,
      :host .ged-explorer-panel,
      :host .ged-topbar-menu {
        display: none !important;
      }
      :host .ged-main-container,
      :host .ged-tabs-bar {
        left: 0 !important;
      }
    `
  };

  class EditorShell {
    constructor() {
      this.host = null;
      this.shadow = null;
      this.themeLink = null;
      // Defaults mirror GedSettings.DEFAULT_SETTINGS; content.js feeds the
      // real settings in via updateSettings() before mount(), so these are
      // only a pre-mount fallback, never the rendered state.
      this.state = {
        enabled: false,
        theme: 'vscode-light',
        workspaceName: 'NOVEL',
        activeFile: 'chapter_01.md',
        compactLayout: false,
        brandMasking: false,
        explorerVisible: true,
        privacyOverlay: false,
        privacyCoverStyle: 'readme',
        standalone: false,
        preset: 'novel',
        explorerFiles: [],
        statusBranch: 'main',
        statusLanguage: 'Markdown',
        statusErrors: 0,
        language: (typeof navigator !== 'undefined' && navigator.language && navigator.language.toLowerCase().startsWith('zh')) ? 'zh' : 'en'
      };
      this.chaptersExpanded = true;
      this.collapsedFolders = new Set();
    }

    mount() {
      if (this.host) return;

      try {
        this.host = document.createElement('div');
        this.host.id = 'ged-shell-host';
        this.shadow = this.host.attachShadow({ mode: 'open' });

        this.injectBaseStyles();
        this.injectThemeStylesheet();
        this.render();

        const parent = document.body || document.documentElement;
        parent.appendChild(this.host);

        document.documentElement.dataset.gedActive = 'true';
        this.bindEvents();
      } catch (err) {
        console.warn('[Grok Editor Shell] Mount error:', err);
        // Reset so a later mount() can retry instead of seeing a stale host.
        try {
          if (this.host && this.host.parentNode) this.host.parentNode.removeChild(this.host);
        } catch (e) { /* ignore cleanup errors */ }
        this.host = null;
        this.shadow = null;
        this.themeLink = null;
        delete document.documentElement.dataset.gedActive;
      }
    }

    unmount() {
      if (!this.host) return;

      try {
        if (this.host.parentNode) {
          this.host.parentNode.removeChild(this.host);
        }
      } catch (err) {
        console.warn('[Grok Editor Shell] Unmount error:', err);
      }

      this.host = null;
      this.shadow = null;
      this.themeLink = null;
      delete document.documentElement.dataset.gedActive;
    }

    injectBaseStyles() {
      const style = document.createElement('style');
      style.textContent = `
        :host {
          all: initial;
          font-family: var(--ged-font-family, Consolas, monospace);
          font-size: var(--ged-font-size, 13px);
          color: var(--ged-topbar-fg, #333333);
          box-sizing: border-box;
          user-select: none;
        }

        *, *::before, *::after {
          box-sizing: inherit;
        }

        .ged-overlay-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          pointer-events: none;
          z-index: 2147483000;
          overflow: hidden;
        }

        /* Top Menu Bar */
        .ged-topbar {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 35px;
          background: var(--ged-topbar-bg, #dddddd);
          color: var(--ged-topbar-fg, #333333);
          border-bottom: 1px solid var(--ged-topbar-border, #cccccc);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 10px;
          pointer-events: auto;
          z-index: 2147483010;
        }

        .ged-topbar-left {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .ged-app-icon {
          width: 16px;
          height: 16px;
          min-width: 16px;
          margin-right: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ged-app-icon svg {
          width: 16px !important;
          height: 16px !important;
          display: block;
        }

        .ged-topbar-menu {
          display: flex;
          align-items: center;
          gap: 2px;
        }

        .ged-menu-item {
          padding: 3px 7px;
          border-radius: 4px;
          cursor: default;
          font-size: var(--ged-font-size-sm, 11px);
          color: var(--ged-topbar-fg, #333333);
          transition: background-color 0.15s;
        }

        .ged-menu-item:hover {
          background: var(--ged-menu-hover-bg, #c8c8c8);
        }

        .ged-topbar-center {
          font-size: var(--ged-font-size-sm, 11px);
          opacity: 0.85;
          letter-spacing: 0.3px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 40%;
        }

        .ged-topbar-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ged-topbar-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--ged-topbar-fg, #333333);
          padding: 4px;
          border-radius: 3px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.15s;
        }

        .ged-topbar-btn:hover {
          background: var(--ged-menu-hover-bg, #c8c8c8);
        }

        .ged-topbar-btn svg {
          width: 14px;
          height: 14px;
        }

        /* Activity Bar */
        .ged-activity-bar {
          position: absolute;
          top: 35px;
          bottom: 22px;
          left: 0;
          width: 48px;
          background: var(--ged-activity-bg, #2c2c2c);
          color: var(--ged-activity-fg, #999999);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          padding: 6px 0;
          pointer-events: auto;
          z-index: 2147483010;
        }

        .ged-activity-top, .ged-activity-bottom {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          gap: 4px;
        }

        .ged-activity-btn {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          background: none;
          border: none;
          color: var(--ged-activity-fg, #999999);
          position: relative;
          transition: color 0.15s;
        }

        .ged-activity-btn svg {
          width: 24px;
          height: 24px;
        }

        .ged-activity-btn:hover {
          color: var(--ged-activity-active-fg, #ffffff);
        }

        /* Visual-only activity buttons (search/git/extensions have no action):
         * dim them and drop the pointer affordance so they don't promise a click. */
        .ged-activity-btn.disabled-visual {
          cursor: default;
          opacity: 0.55;
        }

        .ged-activity-btn.disabled-visual:hover {
          color: var(--ged-activity-fg, #999999);
        }

        .ged-activity-btn.active {
          color: var(--ged-activity-active-fg, #ffffff);
          background: var(--ged-activity-active-bg, #2c2c2c);
        }

        .ged-activity-btn.active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 2px;
          background: var(--ged-activity-active-bar, #007acc);
        }

        /* Explorer Panel */
        .ged-explorer-panel {
          position: absolute;
          top: 35px;
          bottom: 22px;
          left: 48px;
          width: 210px;
          background: var(--ged-sidebar-bg, #f3f3f3);
          color: var(--ged-sidebar-fg, #333333);
          border-right: 1px solid var(--ged-sidebar-border, #e5e5e5);
          display: flex;
          flex-direction: column;
          pointer-events: auto;
          z-index: 2147483005;
          overflow: hidden;
        }

        .ged-explorer-header {
          padding: 8px 14px;
          font-size: var(--ged-font-size-sm, 11px);
          font-weight: 600;
          text-transform: uppercase;
          color: var(--ged-sidebar-header-fg, #6f6f6f);
          letter-spacing: 0.5px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .ged-explorer-tree {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 4px 0;
        }

        .ged-tree-section {
          padding: 4px 10px;
          font-size: var(--ged-font-size-sm, 11px);
          font-weight: bold;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
          color: var(--ged-sidebar-fg, #333333);
        }

        .ged-tree-section svg {
          width: 12px;
          height: 12px;
        }

        .ged-tree-item {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          cursor: pointer;
          font-size: 12px;
          color: var(--ged-sidebar-fg, #333333);
          transition: background-color 0.1s;
        }

        .ged-tree-item.nested {
          padding-left: 26px;
        }

        .ged-tree-item:hover {
          background: var(--ged-sidebar-item-hover, #e8e8e8);
        }

        .ged-tree-item.active {
          background: var(--ged-sidebar-item-active, #e4e6f1);
          color: var(--ged-sidebar-item-active-fg, #007acc);
          font-weight: 500;
        }

        .ged-tree-item svg {
          width: 14px;
          height: 14px;
          flex-shrink: 0;
        }

        /* Tabs Bar */
        .ged-tabs-bar {
          position: absolute;
          top: 35px;
          height: 35px;
          left: 258px;
          right: 0;
          background: var(--ged-tab-bar-bg, #ececec);
          border-bottom: 1px solid var(--ged-tab-bar-border, #dddddd);
          display: flex;
          align-items: stretch;
          pointer-events: auto;
          z-index: 2147483005;
          overflow-x: auto;
          overflow-y: hidden;
        }

        .ged-tabs-bar.no-sidebar {
          left: 48px;
        }

        .ged-tabs-bar.standalone {
          left: 0;
        }

        .ged-tab {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 0 12px;
          background: var(--ged-tab-bg, #ececec);
          color: var(--ged-tab-fg, #666666);
          border-right: 1px solid var(--ged-tab-bar-border, #dddddd);
          cursor: pointer;
          font-size: 12px;
          position: relative;
          min-width: 130px;
          max-width: 220px;
          height: 100%;
          box-sizing: border-box;
        }

        .ged-tab > svg:first-child {
          width: 15px !important;
          height: 15px !important;
          min-width: 15px !important;
          max-width: 15px !important;
          flex-shrink: 0 !important;
        }

        .ged-tab.active {
          background: var(--ged-tab-active-bg, #ffffff);
          color: var(--ged-tab-active-fg, #333333);
        }

        .ged-tab.active::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--ged-tab-active-border, #007acc);
        }

        .ged-tab-title {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          flex: 1;
          min-width: 0;
          font-size: 12px;
          line-height: 1.4;
          margin: 0 4px;
        }

        .ged-tab-close {
          width: 18px;
          height: 18px;
          min-width: 18px;
          border-radius: 3px;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0.6;
          cursor: default;
          flex-shrink: 0;
        }

        .ged-tab-close:hover {
          opacity: 1;
        }

        .ged-tab-close svg {
          width: 12px !important;
          height: 12px !important;
        }

        /* Status Bar */
        .ged-statusbar {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 22px;
          background: var(--ged-statusbar-bg, #007acc);
          color: var(--ged-statusbar-fg, #ffffff);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 8px;
          font-size: var(--ged-font-size-sm, 11px);
          pointer-events: auto;
          z-index: 2147483010;
        }

        .ged-statusbar-left, .ged-statusbar-right {
          display: flex;
          align-items: center;
          height: 100%;
        }

        .ged-status-item {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 0 6px;
          height: 100%;
          cursor: pointer;
          transition: background 0.15s;
        }

        .ged-status-item:hover {
          background: var(--ged-statusbar-hover, #1f8ad2);
        }

        .ged-status-item svg {
          width: 12px;
          height: 12px;
        }

        /* Screen Privacy Cover */
        .ged-privacy-cover {
          position: fixed;
          top: 35px;
          left: 0;
          right: 0;
          bottom: 22px;
          background: var(--ged-cover-bg, #ffffff);
          color: var(--ged-cover-fg, #24292f);
          padding: 40px 60px;
          overflow-y: auto;
          pointer-events: auto;
          z-index: 2147483100;
          box-sizing: border-box;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
        }

        .ged-privacy-container {
          max-width: 860px;
          margin: 0 auto;
        }

        .ged-privacy-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--ged-cover-border, #d0d7de);
          padding-bottom: 12px;
          margin-bottom: 24px;
        }

        .ged-privacy-title {
          font-size: 22px;
          font-weight: 600;
          margin: 0;
        }

        .ged-privacy-close-btn {
          background: var(--ged-statusbar-bg, #007acc);
          color: #fff;
          border: none;
          padding: 6px 14px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .ged-privacy-cover h1, .ged-privacy-cover h2, .ged-privacy-cover h3 {
          color: inherit;
        }

        .ged-privacy-cover h1 {
          font-size: 26px;
          border-bottom: 1px solid var(--ged-cover-border, #d0d7de);
          padding-bottom: 8px;
        }

        .ged-privacy-cover h2 {
          font-size: 18px;
          margin-top: 24px;
        }

        .ged-privacy-cover ul {
          padding-left: 24px;
          line-height: 1.7;
        }

        .ged-privacy-cover code {
          background: var(--ged-cover-code-bg, #f6f8fa);
          border: 1px solid var(--ged-cover-border, #d0d7de);
          padding: 2px 6px;
          border-radius: 4px;
          font-family: Consolas, monospace;
          font-size: 12px;
        }

        .ged-privacy-cover pre {
          background: var(--ged-cover-code-bg, #f6f8fa);
          border: 1px solid var(--ged-cover-border, #d0d7de);
          padding: 16px;
          border-radius: 6px;
          overflow-x: auto;
          font-family: Consolas, monospace;
          font-size: 13px;
          line-height: 1.5;
        }

        /* Fake OS window controls (standalone app windows only). Every button
           has a real action: it summons the privacy cover. */
        .ged-window-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--ged-topbar-fg, #333333);
          padding: 4px;
          border-radius: 3px;
          display: flex;
          align-items: center;
        }

        .ged-window-btn:hover {
          background: var(--ged-menu-hover-bg, #c8c8c8);
        }

        .ged-window-btn svg {
          width: 12px;
          height: 12px;
        }

        /* Privacy cover variant: code-review diff */
        .ged-diff-line {
          display: block;
          font-family: Consolas, monospace;
          font-size: 12.5px;
          padding: 1px 8px;
          white-space: pre;
        }

        .ged-diff-add {
          background: rgba(46, 160, 67, 0.18);
        }

        .ged-diff-del {
          background: rgba(248, 81, 73, 0.18);
          opacity: 0.85;
        }

        .ged-diff-hunk {
          opacity: 0.55;
        }

        /* Privacy cover variant: spreadsheet */
        .ged-sheet-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
          margin-top: 8px;
        }

        .ged-sheet-table th,
        .ged-sheet-table td {
          border: 1px solid var(--ged-cover-border, #d0d7de);
          padding: 7px 10px;
          text-align: left;
        }

        .ged-sheet-table th {
          background: var(--ged-cover-code-bg, #f6f8fa);
          font-weight: 600;
        }

        /* Privacy cover variant: video meeting grid */
        .ged-meeting-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
          gap: 14px;
          margin: 16px 0;
        }

        .ged-meeting-tile {
          border: 1px solid var(--ged-cover-border, #d0d7de);
          border-radius: 10px;
          padding: 22px 0 14px;
          text-align: center;
          background: var(--ged-cover-code-bg, #f6f8fa);
        }

        .ged-meeting-tile.speaking {
          outline: 2px solid var(--ged-statusbar-bg, #007acc);
          outline-offset: -2px;
        }

        .ged-meeting-avatar {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          margin: 0 auto 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-weight: 700;
          font-size: 18px;
        }

        .ged-meeting-name {
          font-size: 13px;
          font-weight: 600;
        }

        .ged-meeting-role {
          font-size: 11px;
          opacity: 0.65;
          margin-top: 3px;
        }
      `;
      this.shadow.appendChild(style);
    }

    injectThemeStylesheet() {
      if (!this.shadow) return;

      try {
        let themeStyle = this.shadow.querySelector('#ged-theme-style');
        if (!themeStyle) {
          themeStyle = document.createElement('style');
          themeStyle.id = 'ged-theme-style';
          this.shadow.appendChild(themeStyle);
        }
        themeStyle.textContent = THEMES_CSS[this.state.theme] || THEMES_CSS['vscode-light'];
      } catch (err) {
        console.warn('[Grok Editor Shell] Theme style injection error:', err);
      }
    }

    render() {
      if (!this.shadow) return;

      // Remove existing container if any
      const existing = this.shadow.querySelector('.ged-overlay-container');
      if (existing) {
        existing.remove();
      }

      const container = document.createElement('div');
      container.className = 'ged-overlay-container';

      const isNotepad = this.state.theme === 'notepad';
      const isMinimal = this.state.theme === 'minimal';
      const showSidebar = !isNotepad && !isMinimal && this.state.explorerVisible;

      let tabsBarLeftClass = '';
      if (isNotepad || isMinimal) {
        tabsBarLeftClass = 'standalone';
      } else if (!this.state.explorerVisible) {
        tabsBarLeftClass = 'no-sidebar';
      }

      const activeFile = String(this.state.activeFile || 'chapter_01.md').split('/').pop();
      const displayFile = isNotepad ? activeFile.replace(/\.md$/i, '.txt') : activeFile;
      // activeFile comes from a user text input via storage: it is interpolated
      // into innerHTML below, so it must be escaped like workspaceName.
      const displayFileEscaped = this.escapeHtml(displayFile);

      const isZh = this.state.language === 'zh';

      // App icon corresponding to current mode
      let appIconSvg = SVG_ICONS.vscode;
      let modeDisplayName = 'Visual Studio Code';
      if (isNotepad) {
        appIconSvg = SVG_ICONS.notepad;
        modeDisplayName = isZh ? '记事本' : 'Notepad';
      } else if (isMinimal) {
        appIconSvg = SVG_ICONS.minimal;
        modeDisplayName = isZh ? '极简编辑器' : 'Editor';
      }

      // File icon corresponding to mode and active file
      const isMarkdownFile = activeFile.endsWith('.md');
      let activeFileIcon = SVG_ICONS.fileMd;
      if (isNotepad) {
        activeFileIcon = SVG_ICONS.fileTxt;
      } else if (isMinimal) {
        activeFileIcon = SVG_ICONS.fileClean;
      } else if (!isMarkdownFile) {
        activeFileIcon = SVG_ICONS.fileTxt;
      }

      const baseName = (f) => String(f).split('/').pop();
      const fileIconFor = (file) => {
        if (isNotepad) return SVG_ICONS.fileTxt;
        if (isMinimal) return SVG_ICONS.fileClean;
        return baseName(file).toLowerCase().endsWith('.md') ? SVG_ICONS.fileMd : SVG_ICONS.fileTxt;
      };
      // Explorer tree is data-driven: settings.explorerFiles (preset/custom)
      // wins; with none stored, fall back to the built-in NOVEL tree below.
      const effectiveFiles = (Array.isArray(this.state.explorerFiles) && this.state.explorerFiles.length)
        ? this.state.explorerFiles.map(String)
        : [...EXPLORER_DATA.chapters.map(f => `${EXPLORER_DATA.chaptersFolder}/${f}`), ...EXPLORER_DATA.rootFiles];
      const folderOrder = [];
      const folderMap = new Map();
      const rootFilesList = [];
      for (const f of effectiveFiles) {
        const idx = f.indexOf('/');
        if (idx > 0) {
          const folder = f.slice(0, idx);
          if (!folderMap.has(folder)) { folderMap.set(folder, []); folderOrder.push(folder); }
          folderMap.get(folder).push(f);
        } else {
          rootFilesList.push(f);
        }
      }
      const treeItemHtml = (file, nested) => {
        const base = baseName(file);
        const disp = isNotepad ? base.replace(/\.md$/i, '.txt') : base;
        const isActive = activeFile === base;
        return `<div class="ged-tree-item ${nested ? 'nested ' : ''}${isActive ? 'active' : ''}" data-file="${this.escapeHtml(file)}" tabindex="0" role="button" ${isActive ? 'aria-current="true"' : ''}>${fileIconFor(file)}<span>${this.escapeHtml(disp)}</span></div>`;
      };
      const explorerTreeHtml = folderOrder.map(folder => {
        const expanded = !this.collapsedFolders.has(folder);
        return `<div class="ged-tree-section" data-folder="${this.escapeHtml(folder)}" tabindex="0" role="button" aria-expanded="${expanded}">${expanded ? SVG_ICONS.chevronDown : SVG_ICONS.chevronRight}${SVG_ICONS.folder}<span>${this.escapeHtml(folder)}</span></div><div style="display:${expanded ? 'block' : 'none'};">${folderMap.get(folder).map(f => treeItemHtml(f, true)).join('')}</div>`;
      }).join('') + rootFilesList.map(f => treeItemHtml(f, false)).join('');

      const statusBranchEscaped = this.escapeHtml(this.state.statusBranch || 'main');
      const statusLanguageEscaped = this.escapeHtml(this.state.statusLanguage || 'Markdown');
      const statusErrors = (typeof this.state.statusErrors === 'number' && this.state.statusErrors >= 0) ? this.state.statusErrors : 0;

      // Privacy-cover body variants. All are static markup (no external
      // assets); the page from which the cover is summoned stays untouched.
      const privacyBodyHtml = (() => {
        switch (this.state.privacyCoverStyle) {
          case 'diff':
            return `
              <h1>Code Review — orders.ts</h1>
              <p>${isZh ? '内部评审中的变更与未解决评论。' : 'Pending changes and unresolved review comments.'}</p>
              <pre><code><span class="ged-diff-line ged-diff-hunk">@@ -42,6 +42,8 @@ export function createOrder(input) {</span><span class="ged-diff-line">   const items = await loadItems(input.itemIds);</span><span class="ged-diff-line ged-diff-del">-  const total = items.reduce((s, i) =&gt; s + i.price, 0);</span><span class="ged-diff-line ged-diff-add">+  const total = items.reduce((s, i) =&gt; s + i.price * i.qty, 0);</span><span class="ged-diff-line ged-diff-add">+  assertPositive(total, 'total must be positive');</span><span class="ged-diff-line">   return { id: nextId(), total, items };</span><span class="ged-diff-line ged-diff-del">-  // TODO: validate currency</span><span class="ged-diff-line ged-diff-add">+  validateCurrency(input.currency);</span></code></pre>
              <h2>Reviewer comments</h2>
              <ul>
                <li><strong>alex-dev:</strong> Please cover the zero-quantity case in tests.</li>
                <li><strong>chen.wei:</strong> Currency validation should run before the DB write.</li>
                <li><strong>priya:</strong> Ship it once CI is green on this branch.</li>
              </ul>`;
          case 'sheet':
            return `
              <h1>Q4 Sprint Tracker</h1>
              <p>${isZh ? '季度迭代任务进度表（含负责人与截止日期）。' : 'Quarterly sprint task tracker with owners and due dates.'}</p>
              <table class="ged-sheet-table">
                <thead><tr><th>Task</th><th>Owner</th><th>Status</th><th>Due</th></tr></thead>
                <tbody>
                  <tr><td>Refactor configuration loader</td><td>Alex Morgan</td><td>Done</td><td>Dec 08</td></tr>
                  <tr><td>Memory leak profiling</td><td>Priya Nair</td><td>In progress</td><td>Dec 15</td></tr>
                  <tr><td>API schema review</td><td>Chen Wei</td><td>Todo</td><td>Dec 19</td></tr>
                  <tr><td>E2E regression suite</td><td>Sam Ortiz</td><td>Todo</td><td>Jan 06</td></tr>
                </tbody>
              </table>
              <h2>Notes</h2>
              <ul>
                <li>Freeze scope on Dec 20; only critical fixes after that.</li>
                <li>Release candidate builds every Friday afternoon.</li>
              </ul>`;
          case 'meeting':
            return `
              <h1>Weekly Sync — Internal</h1>
              <p>${isZh ? '本周同步会议（已静音 joining 以外人员）。' : 'Weekly team sync. You are muted.'}</p>
              <div class="ged-meeting-grid">
                <div class="ged-meeting-tile speaking"><div class="ged-meeting-avatar" style="background:#007acc">AM</div><div class="ged-meeting-name">Alex Morgan</div><div class="ged-meeting-role">${isZh ? '产品经理 · 正在发言' : 'PM · speaking'}</div></div>
                <div class="ged-meeting-tile"><div class="ged-meeting-avatar" style="background:#d29922">晨</div><div class="ged-meeting-name">陈晨</div><div class="ged-meeting-role">${isZh ? '后端工程师' : 'Backend engineer'}</div></div>
                <div class="ged-meeting-tile"><div class="ged-meeting-avatar" style="background:#8957e5">P</div><div class="ged-meeting-name">Priya Nair</div><div class="ged-meeting-role">${isZh ? '测试工程师' : 'QA engineer'}</div></div>
                <div class="ged-meeting-tile"><div class="ged-meeting-avatar" style="background:#1a7f64">S</div><div class="ged-meeting-name">Sam Ortiz</div><div class="ged-meeting-role">${isZh ? '运维工程师' : 'SRE'}</div></div>
              </div>
              <h2>Agenda</h2>
              <ul>
                <li>Sprint review and demo (${isZh ? '迭代演示' : 'demo slot'})</li>
                <li>Release timeline for the December build</li>
                <li>Open questions: staffing for the migration task</li>
              </ul>`;
          default:
            return `
              <h1>Architecture Documentation &amp; Sprint Goals</h1>
              <p>${isZh ? '内部项目笔记与技术重构需求规划。' : 'Internal project notes and technical requirements for system module refactoring.'}</p>

              <h2>Active Sprint Checklist</h2>
              <ul>
                <li><strong>[DONE]</strong> Refactor configuration loader and boundary handlers (${isZh ? '重构配置加载器与异常边界' : 'core sync'})</li>
                <li><strong>[DONE]</strong> Memory leak profiling and GC baseline analysis (${isZh ? '内存泄漏与GC基准分析' : 'heap snapshots'})</li>
                <li><strong>[IN PROGRESS]</strong> Review state management synchronization (${isZh ? '评审跨组件状态同步逻辑' : 'event channel'})</li>
                <li><strong>[PENDING]</strong> Update API technical specifications and schema (${isZh ? '更新API技术规范文档' : 'spec schema'})</li>
                <li><strong>[PENDING]</strong> Automated end-to-end regression validation (${isZh ? '自动化端到端回归验证' : 'test suite'})</li>
              </ul>

              <h2>Core Service Configuration</h2>
              <pre><code>/**
 * Project Configuration Schema Validator
 * Pure offline runtime parameters
 */
export const SERVICE_CONFIG = {
  version: "1.4.0",
  cluster: "internal-node-pool",
  concurrencyLimit: 64,
  timeoutMs: 5000,
  retryPolicy: {
    maxAttempts: 3,
    backoffFactor: 1.5
  }
};</code></pre>`;
        }
      })();

      container.innerHTML = `
        <!-- Top Menu Bar -->
        <header class="ged-topbar">
          <div class="ged-topbar-left">
            <span class="ged-app-icon" title="${modeDisplayName}">
              ${appIconSvg}
            </span>
            <span class="ged-topbar-menu">
              ${isNotepad ? (
                isZh ? `
                  <span class="ged-menu-item">文件</span>
                  <span class="ged-menu-item">编辑</span>
                  <span class="ged-menu-item">搜索</span>
                  <span class="ged-menu-item">视图</span>
                  <span class="ged-menu-item">编码</span>
                  <span class="ged-menu-item">语言</span>
                  <span class="ged-menu-item">设置</span>
                  <span class="ged-menu-item">工具</span>
                ` : `
                  <span class="ged-menu-item">File</span>
                  <span class="ged-menu-item">Edit</span>
                  <span class="ged-menu-item">Search</span>
                  <span class="ged-menu-item">View</span>
                  <span class="ged-menu-item">Encoding</span>
                  <span class="ged-menu-item">Language</span>
                  <span class="ged-menu-item">Settings</span>
                  <span class="ged-menu-item">Tools</span>
                `
              ) : (
                isZh ? `
                  <span class="ged-menu-item">文件</span>
                  <span class="ged-menu-item">编辑</span>
                  <span class="ged-menu-item">选择</span>
                  <span class="ged-menu-item">视图</span>
                  <span class="ged-menu-item">前往</span>
                  <span class="ged-menu-item">运行</span>
                  <span class="ged-menu-item">终端</span>
                  <span class="ged-menu-item">帮助</span>
                ` : `
                  <span class="ged-menu-item">File</span>
                  <span class="ged-menu-item">Edit</span>
                  <span class="ged-menu-item">Selection</span>
                  <span class="ged-menu-item">View</span>
                  <span class="ged-menu-item">Go</span>
                  <span class="ged-menu-item">Run</span>
                  <span class="ged-menu-item">Terminal</span>
                  <span class="ged-menu-item">Help</span>
                `
              )}
            </span>
          </div>
          <div class="ged-topbar-center">
            ${displayFileEscaped} - ${isNotepad ? 'Notepad' : (isMinimal ? (isZh ? '极简编辑器' : 'Editor') : 'Visual Studio Code')}
          </div>
          <div class="ged-topbar-right">
            ${this.state.standalone ? `
            <button class="ged-window-btn" data-window-action="cover" aria-label="${isZh ? '最小化（呼出防窥遮罩）' : 'Minimize (show privacy cover)'}" title="${isZh ? '最小化（呼出防窥遮罩）' : 'Minimize (show privacy cover)'}">${SVG_ICONS.windowMin}</button>
            <button class="ged-window-btn" data-window-action="cover" aria-label="${isZh ? '最大化（呼出防窥遮罩）' : 'Maximize (show privacy cover)'}" title="${isZh ? '最大化（呼出防窥遮罩）' : 'Maximize (show privacy cover)'}">${SVG_ICONS.windowMax}</button>
            <button class="ged-window-btn" data-window-action="cover" aria-label="${isZh ? '关闭（呼出防窥遮罩）' : 'Close (show privacy cover)'}" title="${isZh ? '关闭（呼出防窥遮罩）' : 'Close (show privacy cover)'}">${SVG_ICONS.windowClose}</button>
            ` : ''}
            <button class="ged-topbar-btn" id="ged-btn-privacy" aria-label="${isZh ? '切换防窥遮罩 (Ctrl+Shift+P)' : 'Toggle Privacy Screen (Ctrl+Shift+P)'}" title="${isZh ? '切换防窥遮罩 (Ctrl+Shift+P)' : 'Toggle Privacy Screen (Ctrl+Shift+P)'}">
              ${SVG_ICONS.shield}
            </button>
            <button class="ged-topbar-btn" id="ged-btn-sidebar" aria-label="${isZh ? '折叠/展开侧边栏' : 'Toggle Explorer Sidebar'}" title="${isZh ? '折叠/展开侧边栏' : 'Toggle Explorer Sidebar'}">
              ${SVG_ICONS.explorer}
            </button>
          </div>
        </header>

        <!-- Activity Bar -->
        ${(!isNotepad && !isMinimal) ? `
          <aside class="ged-activity-bar">
            <div class="ged-activity-top">
              <button class="ged-activity-btn ${this.state.explorerVisible ? 'active' : ''}" id="ged-act-explorer" aria-label="${isZh ? '资源管理器' : 'Explorer'}" title="${isZh ? '资源管理器' : 'Explorer'}">
                ${SVG_ICONS.explorer}
              </button>
              <button class="ged-activity-btn disabled-visual" id="ged-act-search" aria-label="${isZh ? '搜索' : 'Search'}" aria-disabled="true" title="${isZh ? '搜索' : 'Search'}">
                ${SVG_ICONS.search}
              </button>
              <button class="ged-activity-btn disabled-visual" id="ged-act-git" aria-label="${isZh ? '源代码管理' : 'Source Control'}" aria-disabled="true" title="${isZh ? '源代码管理' : 'Source Control'}">
                ${SVG_ICONS.git}
              </button>
              <button class="ged-activity-btn disabled-visual" id="ged-act-extensions" aria-label="${isZh ? '扩展' : 'Extensions'}" aria-disabled="true" title="${isZh ? '扩展' : 'Extensions'}">
                ${SVG_ICONS.extensions}
              </button>
            </div>
            <div class="ged-activity-bottom">
              <button class="ged-activity-btn" id="ged-act-settings" aria-label="${isZh ? '设置' : 'Settings'}" title="${isZh ? '设置' : 'Settings'}">
                ${SVG_ICONS.settings}
              </button>
            </div>
          </aside>
        ` : ''}

        <!-- Explorer Sidebar -->
        ${showSidebar ? `
          <nav class="ged-explorer-panel">
            <div class="ged-explorer-header">
              <span>${isZh ? '资源管理器' : 'EXPLORER'}: ${this.escapeHtml(this.state.workspaceName || 'NOVEL')}</span>
            </div>
            <div class="ged-explorer-tree">${explorerTreeHtml}</div>
          </nav>
        ` : ''}

        <!-- Editor Tabs -->
        <div class="ged-tabs-bar ${tabsBarLeftClass}">
          <div class="ged-tab active">
            ${activeFileIcon}
            <span class="ged-tab-title">${displayFileEscaped}</span>
            <span class="ged-tab-close" title="${isZh ? '关闭' : 'Close'}">${SVG_ICONS.close}</span>
          </div>
        </div>

        <!-- Status Bar -->
        <footer class="ged-statusbar">
          <div class="ged-statusbar-left">
            <div class="ged-status-item" title="${isZh ? '当前分支' : 'Git branch'}">
              ${SVG_ICONS.git}
              <span>${statusBranchEscaped}</span>
            </div>
            <div class="ged-status-item">
              <span>${statusErrors}${isZh ? ' 错误' : ' errors'}</span>
            </div>
          </div>
          <div class="ged-statusbar-right">
            ${isNotepad ? `
              <div class="ged-status-item"><span>${isZh ? '第 42 行, 第 18 列' : 'Ln 42, Col 18'}</span></div>
              <div class="ged-status-item"><span>1,024 字节</span></div>
              <div class="ged-status-item"><span>Windows (CRLF)</span></div>
              <div class="ged-status-item"><span>UTF-8</span></div>
            ` : `
              <div class="ged-status-item"><span>${isZh ? '行 42, 列 18' : 'Ln 42, Col 18'}</span></div>
              <div class="ged-status-item"><span>${isZh ? '空格: 4' : 'Spaces: 4'}</span></div>
              <div class="ged-status-item"><span>UTF-8</span></div>
              <div class="ged-status-item"><span>LF</span></div>
              <div class="ged-status-item"><span>${statusLanguageEscaped}</span></div>
            `}
          </div>
        </footer>

        <!-- Privacy Cover Overlay -->
        ${this.state.privacyOverlay ? `
          <div class="ged-privacy-cover">
            <div class="ged-privacy-container">
              <div class="ged-privacy-top-bar">
                <h2 class="ged-privacy-title">README.md - Project Workspace Notes</h2>
                <button class="ged-privacy-close-btn" id="ged-btn-exit-privacy">
                  ${SVG_ICONS.shield} ${isZh ? '退出防窥遮罩 (Ctrl+Shift+P)' : 'Exit Screen Cover (Ctrl+Shift+P)'}
                </button>
              </div>

              ${privacyBodyHtml}
            </div>
          </div>
        ` : ''}
      `;

      this.shadow.appendChild(container);

      // While the privacy cover is up, keep keyboard focus out of the Grok
      // page behind it: typed keys (including Enter to send) must not reach it.
      if (this.state.privacyOverlay && document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    }

    bindEvents() {
      if (!this.shadow) return;

      // Folder sections (chapters/src/draft/...) collapse/expand, generically.
      const folderSections = this.shadow.querySelectorAll('.ged-tree-section[data-folder]');
      folderSections.forEach(section => {
        const toggleFolder = () => {
          const folder = section.getAttribute('data-folder');
          if (!folder) return;
          if (this.collapsedFolders.has(folder)) this.collapsedFolders.delete(folder);
          else this.collapsedFolders.add(folder);
          this.chaptersExpanded = !this.collapsedFolders.has('chapters');
          this.render();
          this.bindEvents();
        };
        section.addEventListener('click', toggleFolder);
        section.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFolder();
          }
        });
      });

      // File items in explorer
      const fileItems = this.shadow.querySelectorAll('.ged-tree-item[data-file]');
      fileItems.forEach(item => {
        item.addEventListener('click', () => {
          const file = item.getAttribute('data-file');
          if (file) {
            this.setActiveFile(file);
          }
        });
        item.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            item.click();
          }
        });
      });

      // Activity Bar Explorer toggle
      const actExplorer = this.shadow.querySelector('#ged-act-explorer');
      if (actExplorer) {
        actExplorer.addEventListener('click', () => {
          this.toggleExplorer();
        });
      }

      // Top bar sidebar button
      const btnSidebar = this.shadow.querySelector('#ged-btn-sidebar');
      if (btnSidebar) {
        btnSidebar.addEventListener('click', () => {
          this.toggleExplorer();
        });
      }

      // Fake OS window controls (standalone only): real action is summoning
      // the privacy cover, so the "window" appears to go away.
      this.shadow.querySelectorAll('.ged-window-btn[data-window-action="cover"]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.togglePrivacyCover(true);
        });
      });

      // Privacy toggle buttons
      const btnPrivacy = this.shadow.querySelector('#ged-btn-privacy');
      if (btnPrivacy) {
        btnPrivacy.addEventListener('click', () => {
          this.togglePrivacyCover();
        });
      }

      const btnExitPrivacy = this.shadow.querySelector('#ged-btn-exit-privacy');
      if (btnExitPrivacy) {
        btnExitPrivacy.addEventListener('click', () => {
          this.togglePrivacyCover(false);
        });
      }

      // Settings button
      const btnSettings = this.shadow.querySelector('#ged-act-settings');
      if (btnSettings) {
        btnSettings.addEventListener('click', () => {
          // Send hint or status
          console.log('[Grok Editor Shell] Settings clicked. Open extension popup from Chrome toolbar.');
        });
      }
    }

    setActiveFile(file) {
      // Tree entries may carry a folder prefix ("src/orders.ts"); the active
      // file shown in the tab/title is always the basename.
      const base = String(file).split('/').pop();
      this.state.activeFile = base;
      if (window.GedTitleManager) {
        window.GedTitleManager.update({ activeFile: base });
      }
      if (window.GedSettings) {
        window.GedSettings.saveSettings({ activeFile: base });
      }
      this.render();
      this.bindEvents();
    }

    toggleExplorer(force) {
      const next = typeof force === 'boolean' ? force : !this.state.explorerVisible;
      this.state.explorerVisible = next;
      if (window.GedSettings) {
        window.GedSettings.saveSettings({ explorerVisible: next });
      }
      if (window.GedAdapter) {
        window.GedAdapter.applyCompactLayout(this.state.compactLayout, next);
      }
      this.render();
      this.bindEvents();
    }

    togglePrivacyCover(force) {
      const next = typeof force === 'boolean' ? force : !this.state.privacyOverlay;
      this.state.privacyOverlay = next;
      if (window.GedTitleManager) {
        window.GedTitleManager.update({ privacyOverlay: next });
      }
      if (window.GedSettings) {
        window.GedSettings.saveSettings({ privacyOverlay: next });
      }
      this.render();
      this.bindEvents();
    }

    updateTheme(theme) {
      this.state.theme = theme;
      this.injectThemeStylesheet();
      this.render();
      this.bindEvents();
      if (window.GedTitleManager) {
        window.GedTitleManager.update({ theme });
      }
    }

    updateSettings(settings) {
      const prevTheme = this.state.theme;
      this.state = {
        ...this.state,
        ...settings
      };

      if (this.shadow) {
        if (this.state.theme !== prevTheme) {
          this.injectThemeStylesheet();
        }
        if (this.host) {
          this.render();
          this.bindEvents();
        }
      }
    }

    escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }
  }

  const instance = new EditorShell();

  if (typeof window !== 'undefined') {
    window.GedShell = instance;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = instance;
  }
})();
