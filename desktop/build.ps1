$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$sdkFiles=@('lib/net462/Microsoft.Web.WebView2.Core.dll','lib/net462/Microsoft.Web.WebView2.WinForms.dll','runtimes/win-x64/native/WebView2Loader.dll','LICENSE.txt','NOTICE.txt')
if ($sdkFiles | Where-Object { !(Test-Path -LiteralPath ("sdk/"+$_)) }){
  Invoke-WebRequest -UseBasicParsing -Uri https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg -OutFile webview.zip
  $sha=[Security.Cryptography.SHA256]::Create()
  $path=(Resolve-Path -LiteralPath 'webview.zip').Path
  try { $digest=[BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($path))).Replace('-','') } finally { $sha.Dispose() }
  if ($digest -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74') { throw 'WebView2 SDK hash mismatch' }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $zip=[IO.Compression.ZipFile]::OpenRead($path)
  try {
    foreach($name in $sdkFiles){
      $dest=Join-Path (Get-Location).Path ('sdk/'+$name)
      [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($dest))
      [IO.Compression.ZipFileExtensions]::ExtractToFile($zip.GetEntry($name),$dest,$true)
    }
  } finally { $zip.Dispose() }
}
node build.js game.html
if ($LASTEXITCODE) { throw "Game bundle failed" }
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $compiler /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 /out:Office.exe /win32icon:desktop\app.ico /resource:desktop\release.pub.xml,release.pub.xml /reference:System.Net.Http.dll /reference:System.Web.Extensions.dll /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.dll /reference:System.Core.dll /reference:sdk\lib\net462\Microsoft.Web.WebView2.Core.dll /reference:sdk\lib\net462\Microsoft.Web.WebView2.WinForms.dll /resource:game.html,index.html /resource:sdk\lib\net462\Microsoft.Web.WebView2.Core.dll,Microsoft.Web.WebView2.Core.dll /resource:sdk\lib\net462\Microsoft.Web.WebView2.WinForms.dll,Microsoft.Web.WebView2.WinForms.dll /resource:sdk\runtimes\win-x64\native\WebView2Loader.dll,WebView2Loader.dll /resource:sdk\LICENSE.txt,LICENSE.txt /resource:sdk\NOTICE.txt,NOTICE.txt desktop\Updates.cs desktop\Office.cs
if ($LASTEXITCODE) { throw "Desktop compilation failed" }
