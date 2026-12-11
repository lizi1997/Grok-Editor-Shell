# Grok Editor Shell - Create Desktop Shortcut
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "           Grok Editor Shell — 一键创建桌面快捷方式" -ForegroundColor Cyan
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/3] 正在检测 Google Chrome 安装路径..." -ForegroundColor Yellow

$chromePaths = @(
    "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "${env:LOCALAPPDATA}\Google\Chrome\Application\chrome.exe"
)

$chrome = $null
foreach ($path in $chromePaths) {
    if ($path -and (Test-Path $path)) {
        $chrome = $path
        break
    }
}

if (-not $chrome) {
    Write-Host "[错误] 未在系统默认路径找到 Google Chrome！" -ForegroundColor Red
    Write-Host "请确保已安装 Google Chrome 浏览器。"
    Read-Host "按回车键退出..."
    exit 1
}

Write-Host "[OK] 找到 Chrome: $chrome" -ForegroundColor Green
Write-Host ""
Write-Host "[2/3] 正在生成桌面图标与快捷方式配置..." -ForegroundColor Yellow

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$iconPath = Join-Path (Split-Path -Parent $scriptDir) "assets\app-icon.ico"
$desktopDir = [System.Environment]::GetFolderPath([System.Environment+SpecialFolder]::Desktop)
$shortcutPath = Join-Path $desktopDir "Visual Studio Code (Grok).lnk"

$ws = New-Object -ComObject WScript.Shell
$shortcut = $ws.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $chrome
$shortcut.Arguments = '--app="https://grok.com/"'
if (Test-Path $iconPath) {
    $shortcut.IconLocation = "$iconPath,0"
} else {
    $shortcut.IconLocation = "$chrome,0"
}
$shortcut.Description = "Grok Editor Shell (Visual Studio Code)"
$shortcut.WorkingDirectory = [System.Environment]::GetFolderPath([System.Environment+SpecialFolder]::UserProfile)
$shortcut.Save()

Write-Host "[3/3] 桌面快捷方式创建成功！" -ForegroundColor Green
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host " ★ 快捷方式已成功放置在桌面：" -ForegroundColor White
Write-Host "    名称: Visual Studio Code (Grok)" -ForegroundColor Green
Write-Host "    位置: $shortcutPath" -ForegroundColor Gray
Write-Host ""
Write-Host " ★ 极致傻瓜化使用方式：" -ForegroundColor Yellow
Write-Host "    直接在电脑桌面上【双击该图标】即可运行！" -ForegroundColor White
Write-Host "    完全无地址栏、无多标签栏，纯正独立 VSCode 窗口！" -ForegroundColor White
Write-Host ""
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""
