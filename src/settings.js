/**
 * Grok Editor Shell - Settings Manager
 * Pure local storage management using chrome.storage.local
 */

(function () {
  'use strict';

  const DEFAULT_SETTINGS = {
    enabled: false, // Default is OFF so daily browsing is 100% native Grok!
    autoStandalone: true, // Automatically enable in standalone App window
    theme: 'vscode-light',
    workspaceName: 'NOVEL',
    activeFile: 'chapter_01.md',
    compactLayout: false,
    brandMasking: false,
    explorerVisible: true,
    privacyOverlay: false,
    privacyCoverStyle: 'readme', // readme | diff | sheet | meeting
    preset: 'novel', // novel | backend | thesis | meeting | custom
    explorerFiles: [], // applied preset/custom file list; empty = built-in NOVEL tree
    statusBranch: 'main',
    statusLanguage: 'Markdown',
    statusErrors: 0,
    language: (typeof navigator !== 'undefined' && navigator.language && navigator.language.toLowerCase().startsWith('zh')) ? 'zh' : 'en'
  };

  const VALID_THEMES = ['vscode-light', 'vscode-dark', 'notepad', 'minimal'];

  // Workspace presets: one click writes the whole disguise profile (name,
  // file tree, active file, theme, status-bar text) into the settings above.
  // `files` entries may contain one folder prefix ("chapters/chapter_01.md");
  // the shell groups by that prefix. activeFile is always the basename.
  const WORKSPACE_PRESETS = {
    novel: {
      workspaceName: 'NOVEL',
      theme: 'vscode-light',
      activeFile: 'chapter_01.md',
      statusBranch: 'main',
      statusLanguage: 'Markdown',
      statusErrors: 0,
      files: [
        'chapters/chapter_01.md',
        'chapters/chapter_02.md',
        'chapters/chapter_03.md',
        'chapters/chapter_07.md',
        'outline.md',
        'characters.md',
        'world.md',
        'timeline.md',
        'notes.md'
      ]
    },
    backend: {
      workspaceName: 'backend',
      theme: 'vscode-dark',
      activeFile: 'orders.ts',
      statusBranch: 'feat/grok-shell',
      statusLanguage: 'TypeScript',
      statusErrors: 0,
      files: [
        'src/server.ts',
        'src/auth.ts',
        'src/orders.ts',
        'src/db.ts',
        'package.json',
        'README.md',
        'docker-compose.yml'
      ]
    },
    thesis: {
      workspaceName: 'THESIS',
      theme: 'vscode-light',
      activeFile: 'chapter_01.md',
      statusBranch: 'main',
      statusLanguage: 'LaTeX',
      statusErrors: 0,
      files: [
        'draft/chapter_01.md',
        'draft/chapter_02.md',
        'draft/results.md',
        'references.bib',
        'outline.md',
        'notes.md'
      ]
    },
    meeting: {
      workspaceName: 'MEETING',
      theme: 'minimal',
      activeFile: '2026-12-11-standup.md',
      statusBranch: 'main',
      statusLanguage: 'Markdown',
      statusErrors: 0,
      files: [
        '2026-12-11-standup.md',
        'sprint-backlog.md',
        'decisions.md',
        'action-items.md'
      ]
    }
  };

  const VALID_PRESETS = [...Object.keys(WORKSPACE_PRESETS), 'custom'];

  const VALID_COVER_STYLES = ['readme', 'diff', 'sheet', 'meeting'];

  // Stored values are merged unchecked; normalize so a corrupted or
  // hand-edited storage payload cannot crash consumers (e.g. shell
  // calling .endsWith/.replace on a non-string activeFile).
  function sanitizeSettings(merged) {
    const out = { ...DEFAULT_SETTINGS, ...(merged && typeof merged === 'object' ? merged : {}) };
    if (!VALID_THEMES.includes(out.theme)) out.theme = DEFAULT_SETTINGS.theme;
    for (const key of ['workspaceName', 'activeFile']) {
      if (typeof out[key] !== 'string' || !out[key]) out[key] = DEFAULT_SETTINGS[key];
    }
    if (out.language !== 'zh' && out.language !== 'en') out.language = DEFAULT_SETTINGS.language;
    for (const key of ['enabled', 'autoStandalone', 'compactLayout', 'brandMasking', 'explorerVisible', 'privacyOverlay']) {
      out[key] = !!out[key];
    }
    if (!VALID_PRESETS.includes(out.preset)) out.preset = DEFAULT_SETTINGS.preset;
    if (!VALID_COVER_STYLES.includes(out.privacyCoverStyle)) out.privacyCoverStyle = DEFAULT_SETTINGS.privacyCoverStyle;
    out.explorerFiles = sanitizeFileList(out.explorerFiles);
    for (const key of ['statusBranch', 'statusLanguage']) {
      if (typeof out[key] !== 'string' || !out[key] || out[key].length > 60) {
        out[key] = DEFAULT_SETTINGS[key];
      }
    }
    const errors = Number(out.statusErrors);
    out.statusErrors = Number.isFinite(errors) ? Math.min(999, Math.max(0, Math.floor(errors))) : DEFAULT_SETTINGS.statusErrors;
    return out;
  }

  function sanitizeFileList(value) {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    const out = [];
    for (const item of value) {
      if (typeof item !== 'string') continue;
      const clean = item.trim().slice(0, 120);
      if (!clean || seen.has(clean)) continue;
      seen.add(clean);
      out.push(clean);
      if (out.length >= 60) break;
    }
    return out;
  }

  /**
   * Loads settings from chrome.storage.local merged with default values
   * @returns {Promise<typeof DEFAULT_SETTINGS>}
   */
  async function loadSettings() {
    try {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
        return { ...DEFAULT_SETTINGS };
      }
      const stored = await chrome.storage.local.get(null);
      return sanitizeSettings(stored);
    } catch (error) {
      console.warn('[Grok Editor Shell] Failed to load settings:', error);
      return { ...DEFAULT_SETTINGS };
    }
  }

  /**
   * Saves partial or complete settings to chrome.storage.local
   * @param {Partial<typeof DEFAULT_SETTINGS>} partialSettings
   * @returns {Promise<typeof DEFAULT_SETTINGS>}
   */
  async function saveSettings(partialSettings) {
    try {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
        return sanitizeSettings(partialSettings);
      }
      await chrome.storage.local.set(partialSettings);
      return await loadSettings();
    } catch (error) {
      console.warn('[Grok Editor Shell] Failed to save settings:', error);
      return sanitizeSettings(partialSettings);
    }
  }

  /**
   * Subscribes to settings changes from storage
   * @param {(newSettings: typeof DEFAULT_SETTINGS, changes: Record<string, chrome.storage.StorageChange>) => void} callback
   * @returns {() => void} Unsubscribe function
   */
  function onSettingsChanged(callback) {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.onChanged) {
      return () => {};
    }

    const listener = (changes, areaName) => {
      if (areaName !== 'local') return;
      loadSettings().then(currentSettings => {
        callback(currentSettings, changes);
      });
    };

    chrome.storage.onChanged.addListener(listener);
    return () => {
      chrome.storage.onChanged.removeListener(listener);
    };
  }

  // Export to global scope for content scripts and popup
  const GedSettings = {
    DEFAULT_SETTINGS,
    WORKSPACE_PRESETS,
    sanitizeSettings,
    loadSettings,
    saveSettings,
    onSettingsChanged
  };

  if (typeof window !== 'undefined') {
    window.GedSettings = GedSettings;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = GedSettings;
  }
})();
