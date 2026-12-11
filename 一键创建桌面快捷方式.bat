@echo off
chcp 65001 >nul
title Grok Editor Shell — 一键创建桌面快捷方式

echo ====================================================================
echo               Grok Editor Shell — 一键创建桌面快捷方式
echo ====================================================================
echo.

node "%~dp0scripts\create-shortcut.js"

if %errorlevel% equ 0 (
    echo.
    echo [成功] 桌面快捷方式已生成！
    echo 您现在可以在电脑桌面上看到【Visual Studio Code (Grok)】图标。
    echo 双击即可直接进入无地址栏、无标签页的独立编辑窗口！
    echo.
) else (
    echo.
    echo [提示] 自动创建遇到异常，您可以尝试运行 scripts\launch-grok-editor.bat。
    echo.
)

pause
