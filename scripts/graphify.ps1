param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]] $GraphifyArgs
)

$ErrorActionPreference = "Stop"

function Get-GraphifyCandidates {
  $env:GRAPHIFY_BIN
  Get-Command graphify -CommandType Application -All -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty Source

  if (Test-Path ".graphify-local.json") {
    $localConfig = Get-Content ".graphify-local.json" -Raw | ConvertFrom-Json
    $localConfig.bin
  }

  if (Test-Path ".codex/hooks.json") {
    $hooks = Get-Content ".codex/hooks.json" -Raw | ConvertFrom-Json
    foreach ($entry in $hooks.hooks.PreToolUse) {
      foreach ($hook in $entry.hooks) {
        if ($hook.command -match '^(?:"([^"]+)"|(.+?))\s+hook-check$') {
          if ($matches[1]) { $matches[1] } else { $matches[2] }
        }
      }
    }
  }

  $uvArchive = Join-Path $env:LOCALAPPDATA "uv\cache\archive-v0"
  if ($env:LOCALAPPDATA -and (Test-Path $uvArchive)) {
    Get-ChildItem -Path $uvArchive -Directory -ErrorAction SilentlyContinue |
      Sort-Object LastWriteTime -Descending |
      ForEach-Object { Join-Path $_.FullName "Scripts\graphify.exe" } |
      Where-Object { Test-Path $_ }
  }
}

function Test-GraphifyCandidate([string] $Candidate) {
  $ErrorActionPreference = "SilentlyContinue"
  try {
    & $Candidate --help *> $null
    return $? -and $LASTEXITCODE -eq 0
  } catch {
    return $false
  }
}

$graphifyPath = Get-GraphifyCandidates |
  Where-Object { $_ } |
  Select-Object -Unique |
  Where-Object { Test-GraphifyCandidate $_ } |
  Select-Object -First 1

if (-not $graphifyPath) {
  Write-Host "Graphify CLI was not found. Install the official CLI first: uv tool install graphifyy (recommended) or pipx install graphifyy. Then rerun this npm script."
  exit 1
}

if (-not $GraphifyArgs -or $GraphifyArgs.Count -eq 0) {
  $GraphifyArgs = @(".")
}

& $graphifyPath @GraphifyArgs
exit $LASTEXITCODE
