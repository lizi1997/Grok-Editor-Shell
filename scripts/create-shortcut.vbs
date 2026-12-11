Option Explicit

Dim ws, fso, chromePath, desktopPath, shortcutPath, iconPath, scriptDir

Set ws = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
iconPath = fso.BuildPath(fso.GetParentFolderName(scriptDir), "assets\app-icon.ico")

' Detect Chrome path
chromePath = ""
If fso.FileExists("C:\Program Files\Google\Chrome\Application\chrome.exe") Then
    chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
ElseIf fso.FileExists("C:\Program Files (x86)\Google\Chrome\Application\chrome.exe") Then
    chromePath = "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
ElseIf fso.FileExists(ws.ExpandEnvironmentStrings("%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe")) Then
    chromePath = ws.ExpandEnvironmentStrings("%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe")
End If

If chromePath = "" Then
    WScript.Echo "[错误] 未检测到 Google Chrome，请确认是否已安装 Chrome。"
    WScript.Quit 1
End If

desktopPath = ws.SpecialFolders("Desktop")
shortcutPath = fso.BuildPath(desktopPath, "Visual Studio Code (Grok).lnk")

Dim shortcut
Set shortcut = ws.CreateShortcut(shortcutPath)
shortcut.TargetPath = chromePath
shortcut.Arguments = "--app=""https://grok.com/"""
If fso.FileExists(iconPath) Then
    shortcut.IconLocation = iconPath & ", 0"
Else
    shortcut.IconLocation = chromePath & ", 0"
End If
shortcut.Description = "Grok Editor Shell - Standalone Mode"
shortcut.WorkingDirectory = ws.ExpandEnvironmentStrings("%USERPROFILE%")
shortcut.Save

WScript.Echo "[OK] 桌面快捷方式已成功创建: " & shortcutPath
WScript.Quit 0
