$exprs = @(
  { label="TSC"; cmd="npx tsc --noEmit" }
  { label="LINT"; cmd="npm run lint" }
  { label="NPM_AUDIT"; cmd="npm audit --omit=dev" }
)
foreach ($e in $exprs) {
  Write-Host ("=== " + $e.label + " ===")
  $out = & pwsh -NoLogo -NoProfile -Command $e.cmd 2>&1
  $out | Select-Object -First 25
}
Write-Host "=== SECRETS SCAN ==="
$secretPattern = "apikey"
Get-ChildItem -Recurse src | ForEach-Object {
  Select-String -Path $_.FullName -Pattern $secretPattern -ErrorAction SilentlyContinue
} | Select-Object -First 10
Write-Host "=== DEPLOY FILES ==="
$deployPattern = "Dockerfile|coolify|docker|compose"
Get-ChildItem -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -match $deployPattern } | ForEach-Object { $_.Name }
Write-Host "=== HAS_DOCKERFILE ==="
Test-Path "Dockerfile"
Test-Path "docker-compose.yml"
