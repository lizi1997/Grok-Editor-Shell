/**
 * Grok Editor Shell - Popup Controller
 * Manages UI controls, i18n bilingual switching, and syncs directly with chrome.storage.local
 */

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.GedSettings) {
    console.error('[Grok Editor Shell] GedSettings not available in popup');
    return;
  }

  const I18N = {
    zh: {
      enableEditorMode: '启用编辑器模式',
      openStandalone: '🚀 独立窗口打开 (无边框)',
      statusOn: '当前状态：已启用 (VS Code 外壳)',
      statusOff: '当前状态：未启用 (日常原生 Grok)',
      autoStandalone: '仅在独立窗口中自动启用',
      theme: '界面主题',
      themeVscodeLight: 'VSCode 浅色',
      themeVscodeDark: 'VSCode 深色',
      themeNotepad: '记事本 (Notepad++)',
      themeMinimal: '极简无边栏',
      workspace: '工作区名称:',
      workspacePreset: '工作区预设:',
      presetNovel: '小说创作 (NOVEL)',
      presetBackend: '后端项目 (backend)',
      presetThesis: '论文写作 (THESIS)',
      presetMeeting: '会议记录 (MEETING)',
      presetCustom: '自定义',
      customFiles: '自定义文件列表（每行一个）:',
      activeFile: '活动文件名:',
      explorer: '资源管理器侧边栏',
      compactLayout: '紧凑布局 (视口避让)',
      brandMasking: '隐藏网站标识 (品牌遮罩)',
      screenPrivacy: '屏幕隐私防窥',
      coverReadme: 'README 笔记',
      coverDiff: '代码评审 Diff',
      coverSheet: '电子表格',
      coverMeeting: '视频会议',
      showCover: '显示防窥遮罩',
      hideCover: '退出防窥遮罩',
      shortcuts: '全局快捷键',
      shortcutEditor: '切换编辑器外壳',
      shortcutCover: '切换防窥遮罩'
    },
    en: {
      enableEditorMode: 'Enable Editor Mode',
      openStandalone: '🚀 Open Standalone Window',
      statusOn: 'Status: Active (Editor Shell)',
      statusOff: 'Status: Disabled (Native Grok)',
      autoStandalone: 'Auto-enable in Standalone Window',
      theme: 'Theme',
      themeVscodeLight: 'VSCode Light',
      themeVscodeDark: 'VSCode Dark',
      themeNotepad: 'Notepad',
      themeMinimal: 'Minimal',
      workspace: 'Workspace:',
      workspacePreset: 'Workspace preset:',
      presetNovel: 'Novel (NOVEL)',
      presetBackend: 'Backend project (backend)',
      presetThesis: 'Thesis (THESIS)',
      presetMeeting: 'Meeting notes (MEETING)',
      presetCustom: 'Custom',
      customFiles: 'Custom files (one per line):',
      activeFile: 'Active file:',
      explorer: 'Explorer',
      compactLayout: 'Compact layout',
      brandMasking: 'Hide site branding',
      screenPrivacy: 'Screen Privacy',
      coverReadme: 'README notes',
      coverDiff: 'Code review diff',
      coverSheet: 'Spreadsheet',
      coverMeeting: 'Video meeting',
      showCover: 'Show Cover',
      hideCover: 'Hide Cover',
      shortcuts: 'Keyboard shortcuts',
      shortcutEditor: 'Editor Mode',
      shortcutCover: 'Screen Cover'
    }
  };

  const statusBadge = document.getElementById('status-badge');
  const statusText = document.getElementById('status-text');
  const enableToggle = document.getElementById('enable-toggle');
  const btnOpenStandalone = document.getElementById('btn-open-standalone');
  const autoStandaloneToggle = document.getElementById('auto-standalone-toggle');
  const themeRadios = document.querySelectorAll('input[name="theme"]');
  const workspaceInput = document.getElementById('workspace-input');
  const presetSelect = document.getElementById('preset-select');
  const customFilesInput = document.getElementById('custom-files-input');
  const fileInput = document.getElementById('file-input');
  const explorerToggle = document.getElementById('explorer-toggle');
  const compactToggle = document.getElementById('compact-toggle');
  const brandToggle = document.getElementById('brand-toggle');
  const btnPrivacyCover = document.getElementById('btn-privacy-cover');
  const coverStyleSelect = document.getElementById('cover-style-select');
  const versionEl = document.getElementById('popup-version');
  // Version has a single source of truth: manifest.json.
  try {
    const manifestVersion = chrome.runtime.getManifest().version;
    if (versionEl && manifestVersion) versionEl.textContent = 'v' + manifestVersion;
  } catch (e) { /* keep the static fallback text */ }

  const btnLangZh = document.getElementById('lang-btn-zh');
  const btnLangEn = document.getElementById('lang-btn-en');

  let currentSettings = await window.GedSettings.loadSettings();

  function applyLanguage(lang) {
    const dict = I18N[lang] || I18N.en;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    if (btnLangZh && btnLangEn) {
      if (lang === 'zh') {
        btnLangZh.classList.add('active');
        btnLangEn.classList.remove('active');
      } else {
        btnLangEn.classList.add('active');
        btnLangZh.classList.remove('active');
      }
    }
  }

  function render(settings) {
    currentSettings = settings;
    const lang = settings.language || 'en';
    const dict = I18N[lang] || I18N.en;

    applyLanguage(lang);

    // Update status badge
    if (settings.enabled) {
      statusBadge.classList.add('active');
      statusText.textContent = dict.statusOn;
    } else {
      statusBadge.classList.remove('active');
      statusText.textContent = dict.statusOff;
    }

    enableToggle.checked = !!settings.enabled;
    if (autoStandaloneToggle) {
      autoStandaloneToggle.checked = settings.autoStandalone !== false;
    }

    themeRadios.forEach(radio => {
      radio.checked = radio.value === settings.theme;
    });

    workspaceInput.value = settings.workspaceName || 'NOVEL';
    if (presetSelect) {
      const knownPreset = window.GedSettings.WORKSPACE_PRESETS && window.GedSettings.WORKSPACE_PRESETS[settings.preset];
      presetSelect.value = (settings.preset === 'custom' || knownPreset) ? settings.preset : 'novel';
    }
    if (customFilesInput) {
      const isCustom = presetSelect && presetSelect.value === 'custom';
      customFilesInput.disabled = !isCustom;
      // Don't clobber what the user is typing; render() also runs on external changes.
      if (document.activeElement !== customFilesInput) {
        customFilesInput.value = (settings.explorerFiles || []).join('\n');
      }
    }
    fileInput.value = settings.activeFile || 'chapter_01.md';

    explorerToggle.checked = !!settings.explorerVisible;
    compactToggle.checked = !!settings.compactLayout;
    brandToggle.checked = !!settings.brandMasking;

    if (coverStyleSelect) coverStyleSelect.value = settings.privacyCoverStyle || 'readme';
    btnPrivacyCover.textContent = settings.privacyOverlay ? dict.hideCover : dict.showCover;
    if (settings.privacyOverlay) {
      btnPrivacyCover.style.backgroundColor = '#d9534f';
    } else {
      btnPrivacyCover.style.backgroundColor = '';
    }
  }

  render(currentSettings);

  // Language switch handlers
  if (btnLangZh) {
    btnLangZh.addEventListener('click', async () => {
      if (currentSettings.language !== 'zh') {
        await window.GedSettings.saveSettings({ language: 'zh' });
      }
    });
  }

  if (btnLangEn) {
    btnLangEn.addEventListener('click', async () => {
      if (currentSettings.language !== 'en') {
        await window.GedSettings.saveSettings({ language: 'en' });
      }
    });
  }

  // Bind controls
  enableToggle.addEventListener('change', async () => {
    if (enableToggle.checked) {
      await window.GedSettings.saveSettings({ enabled: true });
    } else {
      // Explicit OFF also cancels standalone auto-activation, which would
      // otherwise keep the shell on despite enabled=false.
      await window.GedSettings.saveSettings({ enabled: false, autoStandalone: false });
    }
  });

  if (autoStandaloneToggle) {
    autoStandaloneToggle.addEventListener('change', async () => {
      await window.GedSettings.saveSettings({ autoStandalone: autoStandaloneToggle.checked });
    });
  }

  // 1-Click Standalone Window Launch
  if (btnOpenStandalone) {
    btnOpenStandalone.addEventListener('click', () => {
      try {
        if (typeof chrome !== 'undefined' && chrome.windows && chrome.windows.create) {
          chrome.windows.create({
            url: 'https://grok.com/',
            type: 'popup',
            width: 1280,
            height: 860
          });
        } else {
          window.open('https://grok.com/', '_blank', 'popup=yes,width=1280,height=860');
        }
      } catch (err) {
        window.open('https://grok.com/', '_blank', 'popup=yes,width=1280,height=860');
      }
    });
  }

  themeRadios.forEach(radio => {
    radio.addEventListener('change', async () => {
      if (radio.checked) {
        await window.GedSettings.saveSettings({ theme: radio.value });
      }
    });
  });

  workspaceInput.addEventListener('change', async () => {
    const val = workspaceInput.value.trim() || 'NOVEL';
    await window.GedSettings.saveSettings({ workspaceName: val });
  });

  if (presetSelect) {
    presetSelect.addEventListener('change', async () => {
      const id = presetSelect.value;
      if (id === 'custom') {
        await window.GedSettings.saveSettings({ preset: 'custom' });
        if (customFilesInput) customFilesInput.focus();
        return;
      }
      const preset = window.GedSettings.WORKSPACE_PRESETS && window.GedSettings.WORKSPACE_PRESETS[id];
      if (!preset) return;
      // Applying a preset writes the whole disguise profile at once; the
      // content script re-renders from the storage change.
      await window.GedSettings.saveSettings({
        preset: id,
        explorerFiles: preset.files,
        workspaceName: preset.workspaceName,
        activeFile: preset.activeFile,
        theme: preset.theme,
        statusBranch: preset.statusBranch,
        statusLanguage: preset.statusLanguage,
        statusErrors: preset.statusErrors
      });
    });
  }

  if (customFilesInput) {
    customFilesInput.addEventListener('change', async () => {
      const lines = customFilesInput.value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 60);
      await window.GedSettings.saveSettings({ preset: 'custom', explorerFiles: lines });
    });
  }

  fileInput.addEventListener('change', async () => {
    const val = fileInput.value.trim() || 'chapter_01.md';
    await window.GedSettings.saveSettings({ activeFile: val });
  });

  explorerToggle.addEventListener('change', async () => {
    await window.GedSettings.saveSettings({ explorerVisible: explorerToggle.checked });
  });

  compactToggle.addEventListener('change', async () => {
    await window.GedSettings.saveSettings({ compactLayout: compactToggle.checked });
  });

  brandToggle.addEventListener('change', async () => {
    await window.GedSettings.saveSettings({ brandMasking: brandToggle.checked });
  });

  if (coverStyleSelect) {
    coverStyleSelect.addEventListener('change', async () => {
      await window.GedSettings.saveSettings({ privacyCoverStyle: coverStyleSelect.value });
    });
  }

  btnPrivacyCover.addEventListener('click', async () => {
    const nextCover = !currentSettings.privacyOverlay;
    await window.GedSettings.saveSettings({ privacyOverlay: nextCover });
    const lang = currentSettings.language || 'en';
    const dict = I18N[lang] || I18N.en;
    btnPrivacyCover.textContent = nextCover ? dict.hideCover : dict.showCover;
    if (nextCover) {
      btnPrivacyCover.style.backgroundColor = '#d9534f';
    } else {
      btnPrivacyCover.style.backgroundColor = '';
    }
  });

  // Listen for storage changes from hotkeys or content script
  window.GedSettings.onSettingsChanged((newSettings) => {
    render(newSettings);
  });
});
