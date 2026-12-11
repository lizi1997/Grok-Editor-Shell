/**
 * Grok Editor Shell - Document Title Manager
 * Handles title spoofing and lightweight <title> tag observation
 */

(function () {
  'use strict';

  // Mode-specific SVG Favicons (encoded data URLs)
  const FAVICONS = {
    vscode: 'data:image/svg+xml;charset=utf-8,%3Csvg%20viewBox%3D%220%200%20100%20100%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M96.5%2010.8L75.9.9c-2.4-1.2-5.2-.7-7.1%201.2L1.3%2063.6c-1.8%201.6-1.8%204.5%200%206.1l5.5%205c1.5%201.4%203.7%201.5%205.3.2L93.4%2013.4c2.7-2.1%206.6-.1%206.6%203.3v-.3c0-2.4-1.4-4.6-3.5-5.6z%22%20fill%3D%22%230065a9%22%2F%3E%3Cpath%20d%3D%22M96.5%2089.2L75.9%2099.1c-2.4%201.2-5.2.7-7.1-1.2L1.3%2036.4c-1.8-1.6-1.8-4.5%200-6.1l5.5-5c1.5-1.4%203.7-1.5%205.3-.2l81.3%2061.6c2.7%202.1%206.6.1%206.6-3.3v.2c0%202.4-1.4%204.6-3.5%205.6z%22%20fill%3D%22%23007acc%22%2F%3E%3Cpath%20d%3D%22M75%2027.3L45.1%2050%2075%2072.7V27.3z%22%20fill%3D%22%231f9cf0%22%2F%3E%3C%2Fsvg%3E',
    notepad: 'data:image/svg+xml;charset=utf-8,%3Csvg%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20x%3D%224%22%20y%3D%223%22%20width%3D%2216%22%20height%3D%2218%22%20rx%3D%222%22%20fill%3D%22%230078d7%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%225%22%20width%3D%2211%22%20height%3D%2214%22%20rx%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cline%20x1%3D%229%22%20y1%3D%228%22%20x2%3D%2216%22%20y2%3D%228%22%20stroke%3D%22%230078d7%22%20stroke-width%3D%221%22%2F%3E%3Cline%20x1%3D%229%22%20y1%3D%2211%22%20x2%3D%2216%22%20y2%3D%2211%22%20stroke%3D%22%230078d7%22%20stroke-width%3D%221%22%2F%3E%3Cline%20x1%3D%229%22%20y1%3D%2214%22%20x2%3D%2214%22%20y2%3D%2214%22%20stroke%3D%22%230078d7%22%20stroke-width%3D%221%22%2F%3E%3Ccircle%20cx%3D%225.5%22%20cy%3D%226%22%20r%3D%220.8%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%225.5%22%20cy%3D%2210%22%20r%3D%220.8%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%225.5%22%20cy%3D%2214%22%20r%3D%220.8%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%225.5%22%20cy%3D%2218%22%20r%3D%220.8%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M16%2019l4-4%201.5%201.5-4%204z%22%20fill%3D%22%23ffb900%22%2F%3E%3Cpath%20d%3D%22M15%2020l1-1-1-1z%22%20fill%3D%22%23e81123%22%2F%3E%3C%2Fsvg%3E',
    minimal: 'data:image/svg+xml;charset=utf-8,%3Csvg%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23555555%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpolyline%20points%3D%2216%2018%2022%2012%2016%206%22%2F%3E%3Cpolyline%20points%3D%228%206%202%2012%208%2018%22%2F%3E%3C%2Fsvg%3E'
  };

  class TitleManager {
    constructor() {
      this.originalTitle = (typeof document !== 'undefined' && document.title) ? document.title : 'Grok';
      this.currentTitle = this.originalTitle;
      this.observer = null;
      this.isApplying = false;
      this.state = {
        enabled: false,
        activeFile: 'chapter_01.md',
        theme: 'vscode-light',
        privacyOverlay: false,
        language: (typeof navigator !== 'undefined' && navigator.language && navigator.language.toLowerCase().startsWith('zh')) ? 'zh' : 'en'
      };
      this._recheckScheduled = false;
    }

    init() {
      if (typeof document !== 'undefined' && document.title && !document.title.includes('Visual Studio Code') && !document.title.includes('Notepad')) {
        this.originalTitle = document.title;
      }
      this.setupObserver();
    }

    setupObserver() {
      if (this.observer) {
        this.observer.disconnect();
      }

      const titleEl = document.querySelector('title');
      if (!titleEl) {
        // If title doesn't exist yet, watch head for its insertion
        const head = document.head || document.documentElement;
        if (head) {
          const headObserver = new MutationObserver(() => {
            if (document.querySelector('title')) {
              headObserver.disconnect();
              this.setupObserver();
            }
          });
          headObserver.observe(head, { childList: true });
        }
        return;
      }

      this.observer = new MutationObserver(() => {
        // Our own writes set isApplying for ~50ms. A Grok title change in
        // that window must not be dropped (originalTitle would go stale):
        // defer and re-handle once the guard clears.
        if (this.isApplying) {
          this.scheduleTitleRecheck();
          return;
        }
        this.handleExternalTitle();
      });

      this.observer.observe(titleEl, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    handleExternalTitle() {
      const newTitle = document.title;
      if (this.state.enabled) {
        // Keep note of what Grok set as original title
        if (!this.isEditorShellTitle(newTitle)) {
          this.originalTitle = newTitle;
        }
        this.applyTitle();
      } else {
        this.originalTitle = newTitle;
      }
    }

    scheduleTitleRecheck() {
      if (this._recheckScheduled) return;
      this._recheckScheduled = true;
      setTimeout(() => {
        this._recheckScheduled = false;
        if (this.isApplying) {
          this.scheduleTitleRecheck();
        } else if (typeof document !== 'undefined') {
          this.handleExternalTitle();
        }
      }, 60);
    }

    isEditorShellTitle(title) {
      return title.endsWith(' - Visual Studio Code') ||
             title.endsWith(' - Notepad') ||
             title.endsWith(' - Editor');
    }

    computeTargetTitle() {
      const file = this.state.privacyOverlay ? 'README.md' : (this.state.activeFile || 'chapter_01.md');
      const theme = this.state.theme || 'vscode-light';

      if (theme === 'notepad') {
        const txtFile = file.replace(/\.md$/i, '.txt');
        return `${txtFile} - Notepad`;
      }
      if (theme === 'minimal') {
        return this.state.language === 'zh' ? `${file} - 极简编辑器` : `${file} - Editor`;
      }
      return `${file} - Visual Studio Code`;
    }

    applyFavicon() {
      if (typeof document === 'undefined' || !this.state.enabled) return;
      const theme = this.state.theme || 'vscode-light';
      let targetSvg = FAVICONS.vscode;
      if (theme === 'notepad') {
        targetSvg = FAVICONS.notepad;
      } else if (theme === 'minimal') {
        targetSvg = FAVICONS.minimal;
      }

      let iconLink = document.querySelector("link[data-ged-favicon='true']");
      if (!iconLink) {
        // Suppress native favicon while editor shell is active
        document.querySelectorAll("link[rel*='icon']:not([data-ged-favicon='true'])").forEach(el => {
          if (!el.hasAttribute('data-ged-prev-href')) {
            el.setAttribute('data-ged-prev-href', el.getAttribute('href') || '');
          }
          el.removeAttribute('href');
        });

        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        iconLink.type = 'image/svg+xml';
        iconLink.setAttribute('data-ged-favicon', 'true');
        const head = document.head || document.documentElement;
        if (head) head.appendChild(iconLink);
      }
      iconLink.href = targetSvg;
    }

    restoreOriginalFavicon() {
      if (typeof document === 'undefined') return;
      const customLink = document.querySelector("link[data-ged-favicon='true']");
      if (customLink && customLink.parentNode) {
        customLink.parentNode.removeChild(customLink);
      }
      document.querySelectorAll("link[data-ged-prev-href]").forEach(el => {
        const prev = el.getAttribute('data-ged-prev-href');
        if (prev) {
          el.setAttribute('href', prev);
          el.removeAttribute('data-ged-prev-href');
        }
      });
    }

    applyTitle() {
      if (!this.state.enabled) return;

      const targetTitle = this.computeTargetTitle();
      if (typeof document !== 'undefined' && document.title !== targetTitle) {
        this.isApplying = true;
        try {
          document.title = targetTitle;
        } finally {
          // Allow small tick before re-enabling mutation response
          setTimeout(() => {
            this.isApplying = false;
          }, 50);
        }
      }
      this.applyFavicon();
    }

    update(state) {
      this.state = {
        ...this.state,
        ...state
      };

      if (this.state.enabled) {
        this.applyTitle();
      } else {
        this.restoreOriginalTitle();
      }
    }

    restoreOriginalTitle() {
      this.isApplying = true;
      try {
        if (typeof document !== 'undefined' && this.originalTitle && document.title !== this.originalTitle) {
          document.title = this.originalTitle;
        }
      } finally {
        setTimeout(() => {
          this.isApplying = false;
        }, 50);
      }
      this.restoreOriginalFavicon();
    }

    destroy() {
      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }
      this.restoreOriginalTitle();
    }
  }

  const instance = new TitleManager();

  if (typeof window !== 'undefined') {
    window.GedTitleManager = instance;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = instance;
  }
})();
