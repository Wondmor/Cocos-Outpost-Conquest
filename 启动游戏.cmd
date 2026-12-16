@echo off
cd /d "%~dp0"
if not exist build\web-desktop\index.html (
 echo Build Web Desktop in Cocos Creator first.
 pause
 exit /b 1
)
node prepare.mjs && node preview.mjs --open
if errorlevel 1 pause

