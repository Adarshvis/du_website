param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$ForwardArgs
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
Push-Location $RepoRoot

try {
  if (-not (Test-Path 'node_modules')) {
    Write-Host '==> Installing dependencies...'
    if ((Get-Command pnpm -ErrorAction SilentlyContinue) -and (Test-Path 'pnpm-lock.yaml')) {
      pnpm install --frozen-lockfile
    } else {
      npm ci
    }
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  }

  $tsxCli = Join-Path $RepoRoot 'node_modules\tsx\dist\cli.mjs'
  & node $tsxCli 'src/scripts/prod-update.ts' @ForwardArgs
  exit $LASTEXITCODE
} finally {
  Pop-Location
}
