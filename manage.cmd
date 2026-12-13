@echo off
REM Caderno M2 launcher (Python TUI). manage.cmd --run development.start skips the TUI.
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0manage.ps1" %*
exit /b %ERRORLEVEL%
