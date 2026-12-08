@echo off
setlocal DisableDelayedExpansion
set "PSModulePath=%SystemRoot%\System32\WindowsPowerShell\v1.0\Modules"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0Manage-Theme.ps1" -Action @ACTION@
set "THEME_RESULT=%ERRORLEVEL%"
if not "%THEME_RESULT%"=="0" echo Action failed. Read the message above and see docs\install.md.
pause
exit /b %THEME_RESULT%
