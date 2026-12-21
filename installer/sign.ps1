param([Parameter(Mandatory)][string]$FilePath)
$ErrorActionPreference = 'Stop'
$thumbprint = $env:TALLER_CERTIFICADO
if ($thumbprint -notmatch '\A[0-9a-f]{40}\z') {
    throw 'TALLER_CERTIFICADO requiere una huella de 40 caracteres hexadecimales.'
}
$certificate = Get-Item -LiteralPath "Cert:\CurrentUser\My\$thumbprint" -ErrorAction SilentlyContinue
$usage = $certificate.Extensions | Where-Object { $_.Oid.Value -eq '2.5.29.37' }
if (-not $certificate.HasPrivateKey -or $usage.EnhancedKeyUsages.Value -notcontains '1.3.6.1.5.5.7.3.3' -or
    -not $certificate.Verify()) {
    throw 'Falta un certificado de firma de codigo vigente y de confianza en Cert:\CurrentUser\My.'
}
$options = @{
    LiteralPath = $FilePath
    Certificate = $certificate
    HashAlgorithm = 'SHA256'
}
if ($env:TALLER_SELLO_TIEMPO) {
    $options.TimestampServer = $env:TALLER_SELLO_TIEMPO
}
Set-AuthenticodeSignature @options | Out-Null
$signature = Get-AuthenticodeSignature -LiteralPath $FilePath
if ($signature.Status -ne 'Valid' -or $signature.SignatureType -ne 'Authenticode' -or
    $signature.SignerCertificate.Thumbprint -ne $thumbprint -or
    ($options.TimestampServer -and -not $signature.TimeStamperCertificate)) {
    throw 'Windows no pudo verificar la firma Authenticode solicitada.'
}
