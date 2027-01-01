# Run on Windows x64 after npm run build, with a local output directory.
[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][string]$Output,
    [string]$SdkArchive,
    [switch]$Smoke
)
Set-StrictMode -Version Latest
$ErrorActionPreference='Stop'
$Root=Split-Path -Parent $PSScriptRoot
$Dist=Join-Path $Root 'dist'
if (!(Test-Path -LiteralPath (Join-Path $Dist 'index.html'))) {throw 'Build the web assets first.'}
$Output=[IO.Path]::GetFullPath($Output)
$Build=Join-Path $Output ('build-'+[guid]::NewGuid().ToString('N'))
$Payload=Join-Path $Build 'app'
$Web=Join-Path $Payload 'www'
$Sdk=Join-Path $Build 'sdk'
$null=New-Item -ItemType Directory -Path (Join-Path $Web 'assets') -Force
$Version='1.0.4402.50'
if (!$SdkArchive) {
    $SdkArchive=Join-Path $Build 'sdk.zip'
    Invoke-WebRequest -UseBasicParsing ("https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$Version/microsoft.web.webview2.$Version.nupkg") -OutFile $SdkArchive
}
if ((Get-FileHash -LiteralPath $SdkArchive -Algorithm SHA256).Hash -ne 'CE932A5FC2E49A050839434EEC3D31F8FF0B7CB8E2FFCC79CB541B256F4B1F2B') {throw 'Unexpected WebView2 SDK package.'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing
[IO.Compression.ZipFile]::ExtractToDirectory($SdkArchive,$Sdk)
foreach ($path in 'lib\net462\Microsoft.Web.WebView2.Core.dll','lib\net462\Microsoft.Web.WebView2.WinForms.dll','runtimes\win-x64\native\WebView2Loader.dll','LICENSE.txt','NOTICE.txt') {
    Copy-Item -LiteralPath (Join-Path $Sdk $path) -Destination $Payload
}
$assets=@(Get-ChildItem -LiteralPath (Join-Path $Dist 'assets') -File)
foreach ($prefix in 'import.worker-*.js','project.worker-*.js','squad.worker-*.js','pair.worker-*.js','index-*.js','index-*.css') {
    if(@($assets | Where-Object Name -like $prefix).Count -ne 1){throw "Missing or stale $prefix. Use a fresh build."}
}
foreach ($asset in $assets) {
    if ($asset.Extension -in '.js','.css','.svg','.woff2') {Copy-Item -LiteralPath $asset.FullName -Destination (Join-Path $Web 'assets')}
}
$policy="default-src 'none'; script-src 'self'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
$html=[IO.File]::ReadAllText((Join-Path $Dist 'index.html'))
[IO.File]::WriteAllText((Join-Path $Web 'index.html'),$html.Replace('<head>',('<head><meta http-equiv="Content-Security-Policy" content="'+$policy+'">')))
$manifest=Join-Path $Build 'assets.list'
$hashes=foreach($file in Get-ChildItem -LiteralPath $Web -File -Recurse) {
    (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash+' '+$file.FullName.Substring($Web.Length+1)
}
[IO.File]::WriteAllLines($manifest,[string[]]$hashes)
$notices=Join-Path $Payload 'Third-party licenses'
$null=New-Item -ItemType Directory -Path $notices
foreach ($module in 'react','react-dom','scheduler','papaparse','canonicalize','jsonc-parser','ajv') {
    $modulePath=Join-Path $Root "node_modules\$module"
    $license=Get-ChildItem -LiteralPath $modulePath -File -Filter 'LICENSE*' | Select-Object -First 1
    if(!$license){throw "License missing for $module"}
    Copy-Item -LiteralPath $license.FullName -Destination (Join-Path $notices "$module.txt")
}
$ico=Join-Path $Build 'app.ico'
$bitmap=New-Object Drawing.Bitmap 64,64
$g=[Drawing.Graphics]::FromImage($bitmap)
$g.SmoothingMode='AntiAlias'
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(16,88,63))),0,0,64,64)
$pen=New-Object Drawing.Pen ([Drawing.Color]::Ivory),5
$g.DrawArc($pen,11,16,42,42,180,180)
$g.DrawLine($pen,32,38,43,26)
$g.FillEllipse([Drawing.Brushes]::Ivory,28,34,8,8)
$stream=[IO.File]::Create($ico)
try {[Drawing.Icon]::FromHandle($bitmap.GetHicon()).Save($stream)} finally {$stream.Dispose();$g.Dispose();$bitmap.Dispose();$pen.Dispose()}
$csc=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$common=@('/nologo','/target:winexe','/platform:x64','/optimize+',"/win32icon:$ico",'/r:System.Windows.Forms.dll','/r:System.Drawing.dll')
$refs=@("/resource:$manifest,assets.list","/r:$Payload\Microsoft.Web.WebView2.Core.dll","/r:$Payload\Microsoft.Web.WebView2.WinForms.dll")
$source=Join-Path $PSScriptRoot 'Moneyball.cs'
& $csc @common @refs "/out:$Payload\Moneyball.exe" $source
if($LASTEXITCODE){throw 'Desktop compile failed.'}
$zip=Join-Path $Build 'Moneyball-portable.zip'
[IO.Compression.ZipFile]::CreateFromDirectory($Payload,$zip)
$exe=Join-Path $Build 'Moneyball-Setup.exe'
& $csc @common '/r:System.IO.Compression.dll' '/r:System.IO.Compression.FileSystem.dll' '/r:Microsoft.CSharp.dll' "/resource:$zip,desktop.zip" "/out:$exe" (Join-Path $PSScriptRoot 'Setup.cs')
if($LASTEXITCODE){throw 'Setup compile failed.'}
if($Smoke) {
    # Test the installer resource, without changing Start or installing for the build account.
    $archive=[Reflection.Assembly]::Load([IO.File]::ReadAllBytes($exe)).GetManifestResourceStream('desktop.zip')
    try {
        if ((Get-FileHash -InputStream $archive).Hash -ne (Get-FileHash -LiteralPath $zip).Hash) {throw 'Setup payload mismatch.'}
    } finally {$archive.Dispose()}
    $testRoot=Join-Path $Build 'verification'
    [IO.Compression.ZipFile]::ExtractToDirectory($zip,$testRoot)
    if (@(Get-ChildItem -LiteralPath $testRoot -Recurse -File | Where-Object Extension -in '.csv','.json','.log','.map').Count) {throw 'Unexpected data files in package.'}
    $test=Join-Path $testRoot 'Check.exe'
    & $csc @common @refs '/define:SMOKE' "/out:$test" $source (Join-Path $PSScriptRoot 'Smoke.cs')
    if($LASTEXITCODE){throw 'Smoke build failed.'}
    function Invoke-MoneyballSmoke([int]$Expected,[string]$Pattern) {
        $process=Start-Process -FilePath $test -WorkingDirectory $testRoot -PassThru -WindowStyle Hidden
        if(!$process.WaitForExit(60000)) { $process.Kill(); throw "Desktop check timed out in $Build" }
        $result=Get-Content -LiteralPath (Join-Path $testRoot 'smoke.log') -Raw
        Write-Output $result
        if ($process.ExitCode -ne $Expected -or $result -notmatch $Pattern){throw 'Desktop check failed.'}
    }
    Invoke-MoneyballSmoke 0 'PASS practice'
    $worker=Get-ChildItem -LiteralPath (Join-Path $testRoot 'www\assets') -Filter 'project.worker-*.js'
    Rename-Item -LiteralPath $worker.FullName -NewName 'missing-worker'
    Invoke-MoneyballSmoke 1 'Incomplete package'

}
Copy-Item -LiteralPath $zip,$exe -Destination $Output
Get-FileHash -LiteralPath (Join-Path $Output 'Moneyball-portable.zip'),(Join-Path $Output 'Moneyball-Setup.exe')
