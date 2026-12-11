const fs = require('fs');
const path = require('path');

console.log('=== STEP 1: MANIFEST & STRUCTURE AUDIT ===');
const rootDir = path.join(__dirname, '..');
const manifestPath = path.join(rootDir, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

if (manifest.manifest_version !== 3) throw new Error('Must be MV3');
if (manifest.permissions.length !== 1 || manifest.permissions[0] !== 'storage') {
  throw new Error('Permissions must strictly be ["storage"]');
}
console.log('✓ Manifest V3 and minimal permissions verified');
if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) {
  throw new Error('manifest.version must be numeric X.Y.Z, got: ' + manifest.version);
}
// The popup shows the version from the manifest at runtime, but its static
// fallback text must agree with manifest.json or a bump will drift.
const popupFallbackVersion = /id="popup-version">([^<]+)</.exec(fs.readFileSync(path.join(rootDir, 'popup/popup.html'), 'utf8'));
if (!popupFallbackVersion || popupFallbackVersion[1].trim() !== 'v' + manifest.version) {
  throw new Error('popup.html fallback version does not match manifest.version ' + manifest.version);
}
console.log('✓ Version ' + manifest.version + ' consistent (manifest + popup fallback)');

// Check icons
for (const [s, p] of Object.entries(manifest.icons)) {
  const f = path.join(rootDir, p);
  if (!fs.existsSync(f)) throw new Error('Missing icon: ' + p);
}
console.log('✓ All 3 icon files exist');

// Check popup
const popupHtml = path.join(rootDir, manifest.action.default_popup);
if (!fs.existsSync(popupHtml)) throw new Error('Missing popup HTML');
console.log('✓ Action default popup exists');

// Check content script files
for (const s of manifest.content_scripts[0].js) {
  if (!fs.existsSync(path.join(rootDir, s))) throw new Error('Missing script: ' + s);
}
console.log('✓ Content scripts verified');

console.log('\n=== STEP 2: I18N COMPLETENESS AUDIT ===');
const popupHtmlContent = fs.readFileSync(popupHtml, 'utf8');
const regex = /data-i18n="([^"]+)"/g;
const i18nMatches = [];
let match;
while ((match = regex.exec(popupHtmlContent)) !== null) {
  i18nMatches.push(match[1]);
}
console.log('Found i18n keys in popup.html:', i18nMatches);

const popupJsContent = fs.readFileSync(path.join(rootDir, 'popup', 'popup.js'), 'utf8');
for (const key of i18nMatches) {
  if (!popupJsContent.includes(key + ':')) {
    throw new Error('Missing i18n translation definition for key: ' + key);
  }
}
console.log('✓ All HTML i18n keys exist in popup.js translation dictionary');

console.log('\n=== STEP 2B: WORKSPACE PRESETS AUDIT ===');
{
  const settingsModule = require('../src/settings.js');
  const presets = settingsModule.WORKSPACE_PRESETS;
  const validThemes = ['vscode-light', 'vscode-dark', 'notepad', 'minimal'];
  for (const [id, preset] of Object.entries(presets)) {
    if (!Array.isArray(preset.files) || preset.files.length === 0) {
      throw new Error('Preset ' + id + ' must define a non-empty files list');
    }
    if (!validThemes.includes(preset.theme)) {
      throw new Error('Preset ' + id + ' has invalid theme: ' + preset.theme);
    }
    if (!preset.workspaceName) {
      throw new Error('Preset ' + id + ' missing workspaceName');
    }
    const basenames = preset.files.map(f => String(f).split('/').pop());
    if (!basenames.includes(preset.activeFile)) {
      throw new Error('Preset ' + id + ' activeFile "' + preset.activeFile + '" is not in its files list');
    }
  }
  const sanitized = settingsModule.sanitizeSettings({
    preset: 'bogus',
    privacyCoverStyle: 'bogus',
    explorerFiles: [' a.md ', 42, '', 'b.ts', 'a.md'],
    statusErrors: -5,
    statusBranch: ''
  });
  if (sanitized.privacyCoverStyle !== 'readme') throw new Error('Invalid privacyCoverStyle must fall back to readme');
  if (sanitized.preset !== 'novel') throw new Error('Invalid preset must fall back to novel');
  if (JSON.stringify(sanitized.explorerFiles) !== JSON.stringify(['a.md', 'b.ts'])) {
    throw new Error('explorerFiles sanitize failed: ' + JSON.stringify(sanitized.explorerFiles));
  }
  if (sanitized.statusErrors !== 0) throw new Error('Negative statusErrors must clamp to 0');
  if (sanitized.statusBranch !== 'main') throw new Error('Empty statusBranch must fall back to default');
  console.log('✓ Workspace presets self-consistent (' + Object.keys(presets).length + ' presets) and sanitizeSettings verified');
}

console.log('\n=== STEP 3: TITLE MANAGER (real module) AUDIT ===');
// Import the REAL title manager instead of re-implementing its logic here:
// a copied simulation drifted from the implementation once already
// (minimal-theme zh title), which gave false confidence.
const titleManager = require('../src/title-manager.js');
function computeTitle(file, theme, privacy, lang) {
  titleManager.state = {
    ...titleManager.state,
    enabled: true,
    activeFile: file,
    theme: theme,
    privacyOverlay: privacy,
    language: lang
  };
  return titleManager.computeTargetTitle();
}

const testCases = [
  { file: 'chapter_01.md', theme: 'vscode-light', privacy: false, lang: 'zh', expected: 'chapter_01.md - Visual Studio Code' },
  { file: 'chapter_07.md', theme: 'vscode-dark', privacy: false, lang: 'en', expected: 'chapter_07.md - Visual Studio Code' },
  { file: 'chapter_02.md', theme: 'notepad', privacy: false, lang: 'zh', expected: 'chapter_02.txt - Notepad' },
  { file: 'notes.md', theme: 'minimal', privacy: false, lang: 'en', expected: 'notes.md - Editor' },
  { file: 'notes.md', theme: 'minimal', privacy: false, lang: 'zh', expected: 'notes.md - 极简编辑器' },
  { file: 'chapter_01.md', theme: 'vscode-light', privacy: true, lang: 'zh', expected: 'README.md - Visual Studio Code' },
  { file: 'chapter_01.md', theme: 'notepad', privacy: true, lang: 'en', expected: 'README.txt - Notepad' }
];

for (const tc of testCases) {
  const res = computeTitle(tc.file, tc.theme, tc.privacy, tc.lang);
  if (res !== tc.expected) {
    throw new Error('Title mismatch: expected "' + tc.expected + '", got "' + res + '"');
  }
}
console.log('✓ Title manager logic verified against real module (' + testCases.length + ' cases passed)');

console.log('\n=== STEP 4: CODE SECURITY & FORBIDDEN TOKENS AUDIT ===');
const jsFiles = [
  'src/settings.js',
  'src/title-manager.js',
  'src/grok-adapter.js',
  'src/shell.js',
  'src/content.js',
  'popup/popup.js'
];

const forbiddenTokens = [
  'eval(', 'new Function', 'chrome.cookies', 'webRequest',
  'XMLHttpRequest', 'WebSocket', 'fetch(',
  'http://', 'https://cdn', 'src="http', "src='http"
];
for (const j of jsFiles) {
  const content = fs.readFileSync(path.join(rootDir, j), 'utf8');
  for (const token of forbiddenTokens) {
    if (content.includes(token)) throw new Error('Forbidden token "' + token + '" in ' + j);
  }
  console.log('✓ Security check passed for ' + j);
}

// Popup markup/styles must not pull remote resources either.
for (const f of ['popup/popup.html', 'popup/popup.css']) {
  const content = fs.readFileSync(path.join(rootDir, f), 'utf8');
  if (content.includes('http://') || content.includes('https://')) {
    throw new Error('External reference in ' + f);
  }
  console.log('✓ Security check passed for ' + f);
}

console.log('\n=== STEP 5: DOCUMENTATION AUDIT ===');
if (!fs.existsSync(path.join(rootDir, 'README.md'))) throw new Error('Missing README.md');
if (!fs.existsSync(path.join(rootDir, 'README_EN.md'))) throw new Error('Missing README_EN.md');
if (!fs.existsSync(path.join(rootDir, 'AGENTS.md'))) throw new Error('Missing AGENTS.md');
console.log('✓ Bilingual README.md & README_EN.md and AGENTS.md verified');

console.log('\n========================================');
console.log('ALL VERIFICATION STAGES PASSED CLEANLY!');
console.log('========================================');
