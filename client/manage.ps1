# Thin wrapper: run repo-root manage.ps1 from client/
$RootManage = Join-Path (Split-Path -Parent $PSScriptRoot) 'manage.ps1'
if (-not (Test-Path -LiteralPath $RootManage)) {
  Write-Host "error: missing $RootManage" -ForegroundColor Red
  Write-Host 'Fallback: npm run manage' -ForegroundColor DarkGray
  Push-Location $PSScriptRoot
  try {
    if (Get-Command npm.cmd -ErrorAction SilentlyContinue) {
      npm.cmd run manage @args
    } else {
      npm run manage @args
    }
    exit $LASTEXITCODE
  } finally {
    Pop-Location
  }
}
& $RootManage @args
exit $LASTEXITCODE