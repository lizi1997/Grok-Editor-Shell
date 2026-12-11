@echo off
chcp 65001 >nul
title Grok Editor Shell - 启动器

echo ========================================================
echo               Grok Editor Shell (App 模式)
echo ========================================================
echo.
echo 正在检测系统中的 Google Chrome 安装路径...

set CHROME_PATH=""

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    set CHROME_PATH="%ProgramFiles%\Google\Chrome\Application\chrome.exe"
    goto :Found
)

if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    set CHROME_PATH="%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
    goto :Found
)

if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" (
    set CHROME_PATH="%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
    goto :Found
)

echo.
echo [错误] 未在系统默认路径中找到 Google Chrome 浏览器！
echo 请确认是否已安装 Google Chrome，或手动在快捷方式中添加参数：
echo     --app="https://grok.com/"
echo.
pause
exit /b 1

:Found
echo [成功] 找到 Chrome: %CHROME_PATH%
echo 正在以独立应用窗口 (App Mode) 启动 https://grok.com/ ...
echo 注意：此模式共享日常浏览器的登录状态与 Cookie，不更改任何配置文件。
echo.

start "" %CHROME_PATH% --app="https://grok.com/"

echo 启动指令已发送。本窗口将在 3 秒后自动关闭...
timeout /t 3 /nobreak >nul
exit /b 0
