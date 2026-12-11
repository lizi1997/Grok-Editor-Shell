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
    language: (typeof navigator !== 'undefined' && navigator.language && navigator.language.toLowerCase().startsWith('zh')) ? 'zh' : 'en'
  };

  const VALID_THEMES = ['vscode-light', 'vscode-dark', 'notepad', 'minimal'];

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
