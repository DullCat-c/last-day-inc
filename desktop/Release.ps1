param([switch]$InitializeKey)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$public=Join-Path $PSScriptRoot 'release.pub.xml'
$csp=New-Object System.Security.Cryptography.CspParameters(24)
$csp.KeyContainerName='DullCat-c.last-day-inc.updates.1'
if (!$InitializeKey) { $csp.Flags=[Security.Cryptography.CspProviderFlags]::UseExistingKey }
$rsa=New-Object System.Security.Cryptography.RSACryptoServiceProvider(3072,$csp)
try{
  $rsa.PersistKeyInCsp=$true
  $xml=$rsa.ToXmlString($false)
  if($InitializeKey -and !(Test-Path -LiteralPath $public)){
    [IO.File]::WriteAllText($public,$xml,[Text.Encoding]::ASCII)
  }
  if($xml -cne [IO.File]::ReadAllText($public).Trim()){throw 'The Windows signing key does not match this repository. No release signed.'}
  if($InitializeKey){Write-Output 'Windows key container and public key ready.';return}
  $version=(Get-Content -Raw package.json|ConvertFrom-Json).version
  if($version -notmatch '^\d+\.\d+\.\d+$'){throw 'Expected a stable numeric version'}
  & "$PSScriptRoot\build.ps1"
  if($LASTEXITCODE -ne 0){throw 'Build failed'}
  $file=Get-Item Office.exe
  if($file.VersionInfo.FileVersion -ne "$version.0"){throw 'Package and launcher version do not match'}
  $out=New-Item -ItemType Directory -Force "dist\v$version"
  $out=$out.FullName
  Copy-Item $file.FullName "$out\LastDayInc-win-x64.exe" -Force
  Copy-Item game.html "$out\LastDayInc.html" -Force
  $hash=(Get-FileHash "$out\LastDayInc-win-x64.exe" -Algorithm SHA256).Hash.ToLowerInvariant()
  $bytes=$file.Length
  $content="LastDayInc-win-x64" + [char]10 + $version + [char]10 + $bytes + [char]10 + $hash
  $sig=$rsa.SignData([Text.Encoding]::ASCII.GetBytes($content),[Security.Cryptography.CryptoConfig]::MapNameToOID('SHA256'))
  $manifest=[ordered]@{version=$version;size=$bytes;sha256=$hash;signature=[Convert]::ToBase64String($sig)}
  [IO.File]::WriteAllText("$out\update.json",($manifest|ConvertTo-Json),[Text.Encoding]::ASCII)
  $lines=foreach($name in @('LastDayInc-win-x64.exe','LastDayInc.html','update.json')){
   (Get-FileHash "$out\$name" -Algorithm SHA256).Hash.ToLowerInvariant()+'  '+$name
  }
  [IO.File]::WriteAllLines("$out\SHA256SUMS.txt",[string[]]$lines,[Text.Encoding]::ASCII)
  Write-Output "Release v$version ready in $out"
}finally{$rsa.Dispose()}
