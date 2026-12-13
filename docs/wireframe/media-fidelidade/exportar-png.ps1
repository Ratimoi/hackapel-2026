# Exporta cada SVG de telas/ para png/ usando o Edge em modo headless.
# Rodar: powershell -ExecutionPolicy Bypass -File docs/wireframe/media-fidelidade/exportar-png.ps1
$ErrorActionPreference = "Continue"
$perfil = Join-Path $env:TEMP "wireframe-edge"
$aqui = Split-Path -Parent $MyInvocation.MyCommand.Path
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
New-Item -ItemType Directory -Force "$aqui\png" | Out-Null
Get-ChildItem "$aqui\telas\*.svg" | ForEach-Object {
    $xml = [xml](Get-Content $_.FullName -Raw -Encoding UTF8)
    $w = [int]$xml.svg.width; $h = [int]$xml.svg.height
    $png = Join-Path "$aqui\png" ($_.BaseName + ".png")
    $url = "file:///" + ($_.FullName -replace '\\', '/')
    & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 "--user-data-dir=$perfil" `
        "--window-size=$w,$h" "--screenshot=$png" $url 2>&1 | Out-Null
    Write-Output "$($_.BaseName).png ($w x $h)"
}
