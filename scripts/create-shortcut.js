const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

console.log('[1/3] Detecting Google Chrome path...');

const chromeCandidates = [
  path.join(process.env['ProgramFiles'] || 'C:\\Program Files', 'Google\\Chrome\\Application\\chrome.exe'),
  path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google\\Chrome\\Application\\chrome.exe'),
  path.join(process.env['LOCALAPPDATA'] || '', 'Google\\Chrome\\Application\\chrome.exe')
];

let chromePath = null;
for (const c of chromeCandidates) {
  if (c && fs.existsSync(c)) {
    chromePath = c;
    break;
  }
}

if (!chromePath) {
  console.error('[ERROR] Could not find Google Chrome installation.');
  process.exit(1);
}

console.log('[OK] Found Chrome at:', chromePath);

console.log('[2/3] Generating desktop shortcut...');
const desktopDir = path.join(os.homedir(), 'Desktop');
const shortcutPath = path.join(desktopDir, 'Visual Studio Code (Grok).lnk');
const iconPath = path.join(__dirname, '..', 'assets', 'app-icon.ico');

// Create temporary VBScript using ASCII only
const vbsPath = path.join(__dirname, 'temp_shortcut.vbs');
const vbsContent = [
  'Set ws = CreateObject("WScript.Shell")',
  `Set s = ws.CreateShortcut(${JSON.stringify(shortcutPath)})`,
  `s.TargetPath = ${JSON.stringify(chromePath)}`,
  's.Arguments = "--app=""https://grok.com/"""',
  `s.IconLocation = ${JSON.stringify(iconPath + ',0')}`,
  's.Description = "Grok Editor Shell (Standalone)"',
  `s.WorkingDirectory = ${JSON.stringify(os.homedir())}`,
  's.Save'
].join('\r\n');

fs.writeFileSync(vbsPath, vbsContent, 'ascii');

try {
  execSync(`cscript //nologo "${vbsPath}"`);
  console.log('[3/3] Desktop shortcut created successfully!');
  console.log('========================================================');
  console.log('★ Shortcut Location:', shortcutPath);
  console.log('★ Usage: Simply double-click the shortcut on your Desktop!');
  console.log('========================================================');
} finally {
  if (fs.existsSync(vbsPath)) {
    fs.unlinkSync(vbsPath);
  }
}
