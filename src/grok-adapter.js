/**
 * Grok Editor Shell - Grok Site Adapter
 * Encapsulates all Grok-specific DOM selector logic and layout adjustments.
 * Low invasiveness: never breaks Grok React DOM or message streaming.
 */

(function () {
  'use strict';

  class GrokAdapter {
    constructor() {
      this.appRoot = null;
    }

    /**
     * Finds the Grok SPA application root element
     * Tries candidates: #__next, #root, body > div (with viewport checks)
     * @returns {HTMLElement | null}
     */
    findAppRoot() {
      if (this.appRoot && document.body.contains(this.appRoot)) {
        return this.appRoot;
      }

      try {
        // Priority 1: standard Next.js / React root identifiers
        let root = document.querySelector('#__next') || document.querySelector('#root');

        // Priority 2: main layout div in body
        if (!root) {
          const directDivs = Array.from(document.querySelectorAll('body > div'));
          root = directDivs.find(div => {
            // Skip our own shell host if already mounted
            if (div.id === 'ged-shell-host') return false;
            const rect = div.getBoundingClientRect();
            // Should occupy majority of window viewport
            return rect.width >= window.innerWidth * 0.7 && rect.height >= window.innerHeight * 0.7;
          });
        }

        // Priority 3: any role="main" or main tag
        if (!root) {
          root = document.querySelector('main');
        }

        if (root) {
          // Don't leak the marker on a previously tagged root (SPA swap).
          if (this.appRoot && this.appRoot !== root) {
            delete this.appRoot.dataset.gedPageRoot;
          }
          this.appRoot = root;
          root.dataset.gedPageRoot = 'true';
        } else {
          // Graceful fallback
        }

        return this.appRoot;
      } catch (err) {
        console.warn('[Grok Editor Shell] Error while finding app root:', err);
        return null;
      }
    }

    /**
     * Synchronizes layout markers to host HTML
     * @param {Object} settings
     */
    updateLayout(settings) {
      if (!settings) return;
      const html = document.documentElement;
      this.findAppRoot();

      html.dataset.gedTheme = settings.theme || 'vscode-light';
      html.dataset.gedSidebarVisible = settings.explorerVisible !== false ? 'true' : 'false';

      if (settings.compactLayout) {
        html.dataset.gedCompact = 'true';
      } else {
        delete html.dataset.gedCompact;
      }

      if (settings.brandMasking) {
        html.dataset.gedBrandMasking = 'true';
      } else {
        delete html.dataset.gedBrandMasking;
      }
    }

    /**
     * Applies or updates compact layout offset
     * @param {boolean} isCompact
     * @param {boolean} sidebarVisible
     */
    applyCompactLayout(isCompact, sidebarVisible) {
      const html = document.documentElement;
      if (!isCompact) {
        this.removeCompactLayout();
        return;
      }

      this.findAppRoot();
      html.dataset.gedCompact = 'true';
      html.dataset.gedSidebarVisible = sidebarVisible ? 'true' : 'false';
    }

    /**
     * Removes compact layout offset
     */
    removeCompactLayout() {
      const html = document.documentElement;
      delete html.dataset.gedCompact;
      delete html.dataset.gedSidebarVisible;
    }

    /**
     * Applies safe brand masking (header/nav/aria-label only, never chat messages)
     * @param {boolean} isMasking
     */
    applyBrandMasking(isMasking) {
      const html = document.documentElement;
      if (!isMasking) {
        this.removeBrandMasking();
        return;
      }
      html.dataset.gedBrandMasking = 'true';
    }

    /**
     * Removes brand masking
     */
    removeBrandMasking() {
      const html = document.documentElement;
      delete html.dataset.gedBrandMasking;
    }

    /**
     * Full cleanup of adapter markers
     */
    cleanup() {
      const html = document.documentElement;
      delete html.dataset.gedCompact;
      delete html.dataset.gedSidebarVisible;
      delete html.dataset.gedBrandMasking;
      delete html.dataset.gedTheme;
      if (this.appRoot) {
        delete this.appRoot.dataset.gedPageRoot;
        this.appRoot = null;
      }
    }
  }

  const instance = new GrokAdapter();

  if (typeof window !== 'undefined') {
    window.GedAdapter = instance;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = instance;
  }
})();
