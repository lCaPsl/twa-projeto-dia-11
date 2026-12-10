# Caderno M2 launcher. Opens a Node TUI (left menu, right description).
# Direct run without TUI:  .\manage.ps1 --run development.start
[CmdletBinding()]
param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$LauncherArgs
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$RepoRoot = $PSScriptRoot
$Tui = Join-Path $RepoRoot 'scripts\manage-console.mjs'

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  throw 'Node.js was not found. Caderno M2 requires Node.js 22 LTS.'
}
if (-not (Test-Path -LiteralPath $Tui)) {
  throw "missing $Tui"
}

& $node.Source $Tui @LauncherArgs
exit $LASTEXITCODE
