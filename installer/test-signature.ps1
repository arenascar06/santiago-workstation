# Only the Windows signature metadata is simulated. The test installer, launcher,
# embedded game bytes and version checks use the actual internal build.
param([string]$Fixture, [string]$Game, [version]$Version)
$ErrorActionPreference = 'Stop'
# Use Windows PowerShell's built-in modules even when called from PowerShell 7.
$env:PSModulePath = "$PSHOME\Modules"
$env:TALLER_CERTIFICADO = '1' * 40
$signature = Join-Path $PSScriptRoot 'sign.ps1'
$digest = (Get-FileHash -LiteralPath $Game -Algorithm SHA256).Hash

function Get-AuthenticodeSignature([string]$LiteralPath) {
    $timestamp = $true
    $thumbprint = $env:TALLER_CERTIFICADO
    if ($LiteralPath -ne $Fixture) {
        $state.embedded = $LiteralPath
        if ($mode -eq 'wrongPublisher') { $thumbprint = '2' * 40 }
        if ($mode -eq 'missingTimestamp') { $timestamp = $false }
    }
    [pscustomobject]@{
        Status = 'Valid'
        SignatureType = 'Authenticode'
        TimeStamperCertificate = $timestamp
        SignerCertificate = [pscustomobject]@{ Thumbprint=$thumbprint; Subject='Publisher'; Issuer='CA' }
    }
}

foreach ($mode in 'current','oldVersion','differentGame','wrongPublisher','missingTimestamp') {
    $state = [pscustomobject]@{ embedded='' }
    $expectedVersion = $Version
    $expectedHash = $digest
    if ($mode -eq 'oldVersion') { $expectedVersion = [version]'0.1.0.0' }
    if ($mode -eq 'differentGame') { $expectedHash = '0' * 64 }
    $failure = ''
    try { & $signature -FilePath $Fixture -ExpectedVersion $expectedVersion -ExpectedGameHash $expectedHash }
    catch { $failure = $_.Exception.Message }
    if ($mode -eq 'current' -and ($failure -or !$state.embedded)) { throw "Verification failed. $failure" }
    if ($mode -eq 'oldVersion' -and $failure -notmatch 'version mismatch') { throw "Version went unchecked. $failure" }
    if ($mode -eq 'differentGame' -and $failure -notmatch 'different game') { throw "Game went unchecked. $failure" }
    if ($mode -in 'wrongPublisher','missingTimestamp' -and $failure -notmatch 'valid Authenticode') {
        throw "Launcher signature went unchecked. $failure"
    }
    if ($state.embedded -and (Test-Path -LiteralPath $state.embedded)) { throw 'Temporary launcher not deleted.' }
}
Write-Output 'Verified installer contents and rejected stale packages with simulated signature metadata.'
