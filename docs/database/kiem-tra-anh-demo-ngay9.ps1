# TV4 ngay 9: Kiem tra anh san pham trong DbSeeder co ton tai trong wwwroot hay khong.
# Chay tai thu muc goc: powershell -ExecutionPolicy Bypass -File docs/database/kiem-tra-anh-demo-ngay9.ps1
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$seedPath = Join-Path $projectRoot 'BackendApi/Data/DbSeeder.cs'
$webRoot = Join-Path $projectRoot 'BackendApi/wwwroot'
$seedText = Get-Content $seedPath -Raw -Encoding UTF8
$matches = [regex]::Matches($seedText, 'ImagePath\s*=\s*"(?<path>/images/products/[^"]+)"')
$missing = @()
foreach ($match in $matches) {
    $relativePath = $match.Groups['path'].Value.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
    $localPath = Join-Path $webRoot $relativePath
    if (-not (Test-Path -LiteralPath $localPath -PathType Leaf)) { $missing += $relativePath }
}
Write-Host "Anh tham chieu trong DbSeeder: $($matches.Count)"
Write-Host "Anh khong tim thay: $($missing.Count)"
foreach ($path in $missing) { Write-Warning $path }
if ($missing.Count -gt 0) { exit 1 }
exit 0
