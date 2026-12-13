@echo off
REM Thin wrapper: run repo-root manage.cmd from client/
setlocal
set "ROOT_MANAGE=%~dp0..\manage.cmd"
if not exist "%ROOT_MANAGE%" (
  echo error: missing %ROOT_MANAGE%
  echo Fallback: npm run manage
  pushd "%~dp0"
  call npm.cmd run manage %*
  set "ERR=%ERRORLEVEL%"
  popd
  exit /b %ERR%
)
call "%ROOT_MANAGE%" %*
exit /b %ERRORLEVEL%