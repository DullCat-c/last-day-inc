param([switch]$Live)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$version=(Get-Content -Raw package.json|ConvertFrom-Json).version
$dir=(New-Item -ItemType Directory -Force ('dist\check-'+[Guid]::NewGuid().ToString('N'))).FullName
$exe=Join-Path $dir 'SelfTest.exe'
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $compiler /nologo /target:exe /platform:x64 /codepage:65001 /out:$exe /resource:desktop\release.pub.xml,release.pub.xml /reference:System.Net.Http.dll /reference:System.Web.Extensions.dll desktop\Updates.cs tests\UpdateTest.cs
if($LASTEXITCODE){throw 'Update test build failed'}
if($Live){ & $exe --live }else{ & $exe "dist\v$version" }
if($LASTEXITCODE){throw 'Update verification failed'}
$proc=Start-Process -FilePath $exe -WorkingDirectory $dir -WindowStyle Hidden -ArgumentList '--verify' -PassThru
if(!$proc.WaitForExit(30000) -or $proc.ExitCode -ne 0 -or !(Test-Path "$dir\desktop-success.txt")){throw 'Installed game smoke test failed'}
Write-Output 'Installed game verified using isolated profile.'
