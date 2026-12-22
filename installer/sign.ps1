[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$FilePath,
    [Parameter(Mandatory,ParameterSetName='Sign')][switch]$Sign,
    [Parameter(Mandatory,ParameterSetName='Verify')][version]$ExpectedVersion,
    [Parameter(Mandatory,ParameterSetName='Verify')][ValidatePattern('\A[0-9a-f]{64}\z')][string]$ExpectedGameHash
)
$ErrorActionPreference = 'Stop'
# Use Windows PowerShell's built-in modules even when called from PowerShell 7.
$env:PSModulePath = "$PSHOME\Modules"
$thumbprint = $env:TALLER_CERTIFICADO
if ($thumbprint -notmatch '\A[0-9a-f]{40}\z') {
    throw 'TALLER_CERTIFICADO must be a 40-digit hexadecimal certificate thumbprint.'
}

function Assert-PublisherSignature([string]$Path) {
    $signature = Get-AuthenticodeSignature -LiteralPath $Path
    $signer = $signature.SignerCertificate
    if ($signature.Status -ne 'Valid' -or $signature.SignatureType -ne 'Authenticode' -or
        $signer.Thumbprint -ne $thumbprint -or $signer.Subject -eq $signer.Issuer -or
        -not $signature.TimeStamperCertificate) {
        throw 'A valid Authenticode signature from the configured publisher with a timestamp is required.'
    }
}

if ($Sign) {
    $certificate = Get-Item -LiteralPath "Cert:\CurrentUser\My\$thumbprint" -ErrorAction SilentlyContinue
    $usage = $certificate.Extensions | Where-Object { $_.Oid.Value -eq '2.5.29.37' }
    if (-not $certificate.HasPrivateKey -or $certificate.Subject -eq $certificate.Issuer -or
        $usage.EnhancedKeyUsages.Value -notcontains '1.3.6.1.5.5.7.3.3' -or -not $certificate.Verify()) {
        throw 'A trusted code signing certificate with a private key is required in Cert:\CurrentUser\My.'
    }
    $timestamp = $env:TALLER_SELLO_TIEMPO
    if ($timestamp -notmatch '\Ahttp://' -or -not [Uri]::IsWellFormedUriString($timestamp, 'Absolute') -or
        ([Uri]$timestamp).UserInfo) {
        throw 'Set TALLER_SELLO_TIEMPO to the timestamp URL provided by the certificate authority.'
    }
    Set-AuthenticodeSignature -LiteralPath $FilePath -Certificate $certificate -HashAlgorithm SHA256 -TimestampServer $timestamp | Out-Null
    Assert-PublisherSignature $FilePath
    return
}

# Validate the actual release candidate, including the payload and embedded launcher,
# without executing its code or relying on a previous build's success.
Assert-PublisherSignature $FilePath
$assembly = [Reflection.Assembly]::ReflectionOnlyLoadFrom($FilePath)
if ($assembly.GetName().Version -ne $ExpectedVersion) {
    throw 'Installer version mismatch. Rebuild the Windows installer before publishing.'
}
$game = [IO.Compression.GZipStream]::new($assembly.GetManifestResourceStream('juego'), [IO.Compression.CompressionMode]::Decompress)
try {
    if ((Get-FileHash -InputStream $game -Algorithm SHA256).Hash -ne $ExpectedGameHash) {
        throw 'Installer contains a different game. Rebuild the Windows installer before publishing.'
    }
} finally { $game.Dispose() }

$launcher = Join-Path ([IO.Path]::GetTempPath()) ("workshop-" + [Guid]::NewGuid() + ".exe")
$output = [IO.File]::Open($launcher, 'CreateNew', 'Write', 'None')
try {
    try {
        $resource = $assembly.GetManifestResourceStream('arranque')
        try { $resource.CopyTo($output) } finally { $resource.Dispose() }
    } finally { $output.Dispose() }
    Assert-PublisherSignature $launcher
    if ([Reflection.AssemblyName]::GetAssemblyName($launcher).Version -ne $ExpectedVersion) {
        throw 'Launcher version mismatch. Rebuild the Windows installer before publishing.'
    }
} finally { [IO.File]::Delete($launcher) }
