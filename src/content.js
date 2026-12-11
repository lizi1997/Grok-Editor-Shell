/**
 * Grok Editor Shell - Content Script Orchestrator
 * Connects settings, Grok adapter, title manager, keyboard shortcuts, and shell lifecycle
 */

(function () {
  'use strict';

  let currentSettings = null;
  let lastUrl = location.href;
  let spaCheckInterval = null;
  let initAttempts = 0;

  async function init() {
    try {
      if (!window.GedSettings || !window.GedShell || !window.GedTitleManager || !window.GedAdapter) {
        if (++initAttempts > 50) {
          console.warn('[Grok Editor Shell] Dependencies missing after 5s, giving up init.');
          return;
        }
        setTimeout(init, 100);
        return;
      }

      currentSettings = await window.GedSettings.loadSettings();

      // Initialize title manager
      window.GedTitleManager.init();

      // Setup keyboard shortcuts
      setupKeybindings();

      // Setup storage listener
      setupSettingsSubscription();

      // Setup SPA URL navigation monitor
      setupSpaMonitor();

      // Apply initial state
      applyCurrentState();
    } catch (error) {
      console.warn('[Grok Editor Shell] Initialization failure:', error);
    }
  }

  function isStandaloneWindow() {
    try {
      if (window.matchMedia && (
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches
      )) {
        return true;
      }
      if (window.locationbar && !window.locationbar.visible) {
        return true;
      }
      if (window.toolbar && !window.toolbar.visible) {
        return true;
      }
      if (window.menubar && !window.menubar.visible) {
        return true;
      }
    } catch (e) {
      // ignore
    }
    return false;
  }

  function shouldActivate() {
    if (!currentSettings) return false;
    // Explicit manual activation
    if (currentSettings.enabled) return true;
    // Auto-standalone activated only when running in standalone app window
    if (currentSettings.autoStandalone && isStandaloneWindow()) return true;
    return false;
  }

  function applyCurrentState() {
    if (!currentSettings) return;

    const active = shouldActivate();

    if (active) {
      // Feed settings into the shell BEFORE mounting so the first render
      // already uses the saved theme/language (updateSettings is a no-render
      // merge while unmounted); mount() then renders exactly once.
      // `standalone` is a transient shell-only flag (never persisted via
      // saveSettings): it lets the shell render fake window controls only
      // in Chrome app-mode windows.
      window.GedShell.updateSettings({ ...currentSettings, standalone: isStandaloneWindow() });
      window.GedShell.mount();

      // Update document title
      window.GedTitleManager.update({
        enabled: true,
        activeFile: currentSettings.activeFile,
        theme: currentSettings.theme,
        privacyOverlay: currentSettings.privacyOverlay,
        language: currentSettings.language
      });

      // Apply adapter layout and dataset customizations
      window.GedAdapter.updateLayout(currentSettings);
    } else {
      // Unmount shell and revert page to 100% native state
      window.GedShell.unmount();
      window.GedAdapter.cleanup();
      window.GedTitleManager.update({ enabled: false });
    }
  }

  function setupKeybindings() {
    window.addEventListener(
      'keydown',
      (e) => {
        const isCtrlOrMeta = e.ctrlKey || e.metaKey;

        // Esc exits the privacy cover
        if (e.key === 'Escape' && currentSettings && currentSettings.privacyOverlay) {
          togglePrivacyCover();
          return;
        }

        // Ctrl + Shift + E: Toggle Editor Mode
        if (isCtrlOrMeta && e.shiftKey && (e.key === 'E' || e.key === 'e')) {
          e.preventDefault();
          e.stopPropagation();
          toggleEditorMode();
          return;
        }

        // Ctrl + Shift + P: Toggle Screen Privacy Cover
        if (isCtrlOrMeta && e.shiftKey && (e.key === 'P' || e.key === 'p')) {
          e.preventDefault();
          e.stopPropagation();
          togglePrivacyCover();
          return;
        }
      },
      true // capture phase to intercept defined shortcuts reliably
    );
  }

  async function toggleEditorMode() {
    if (!currentSettings) return;
    const currentActive = shouldActivate();
    const nextEnabled = !currentActive;
    currentSettings.enabled = nextEnabled;
    const patch = { enabled: nextEnabled };
    // An explicit OFF must also cancel standalone auto-activation,
    // otherwise shouldActivate() would turn the shell right back on.
    if (!nextEnabled && currentSettings.autoStandalone) {
      patch.autoStandalone = false;
      currentSettings.autoStandalone = false;
    }
    await window.GedSettings.saveSettings(patch);
    applyCurrentState();
  }

  async function togglePrivacyCover() {
    // Gate on the derived active state, not raw `enabled`:
    // in standalone auto-activation enabled may be false while the shell is up.
    if (!currentSettings || !shouldActivate()) return;
    const nextCover = !currentSettings.privacyOverlay;
    currentSettings.privacyOverlay = nextCover;
    await window.GedSettings.saveSettings({ privacyOverlay: nextCover });
    window.GedShell.togglePrivacyCover(nextCover);
  }

  function setupSettingsSubscription() {
    window.GedSettings.onSettingsChanged((newSettings) => {
      currentSettings = newSettings;
      applyCurrentState();
    });
  }

  function setupSpaMonitor() {
    if (spaCheckInterval) {
      clearInterval(spaCheckInterval);
    }

    spaCheckInterval = setInterval(() => {
      try {
        if (location.href !== lastUrl) {
          lastUrl = location.href;
          onUrlChanged();
        }
      } catch (err) {
        // Suppress timer errors
      }
    }, 1000);
  }

  function onUrlChanged() {
    if (shouldActivate()) {
      // Re-verify app root and refresh title
      window.GedAdapter.findAppRoot();
      window.GedTitleManager.applyTitle();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
