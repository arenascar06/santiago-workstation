param([Parameter(Mandatory)][string]$Archivo)
$ErrorActionPreference = 'Stop'
$huella = $env:TALLER_CERTIFICADO
if ($huella -notmatch '\A[0-9a-f]{40}\z') {
    throw 'TALLER_CERTIFICADO requiere una huella de 40 caracteres hexadecimales.'
}
$certificado = Get-Item -LiteralPath "Cert:\CurrentUser\My\$huella" -ErrorAction SilentlyContinue
$usos = $certificado.Extensions | Where-Object { $_.Oid.Value -eq '2.5.29.37' }
if (-not $certificado.HasPrivateKey -or $usos.EnhancedKeyUsages.Value -notcontains '1.3.6.1.5.5.7.3.3' -or
    -not $certificado.Verify()) {
    throw 'Falta un certificado de firma de codigo vigente y de confianza en Cert:\CurrentUser\My.'
}
$opciones = @{
    LiteralPath = $Archivo
    Certificate = $certificado
    HashAlgorithm = 'SHA256'
}
if ($env:TALLER_SELLO_TIEMPO) {
    $opciones.TimestampServer = $env:TALLER_SELLO_TIEMPO
}
Set-AuthenticodeSignature @opciones | Out-Null
$firma = Get-AuthenticodeSignature -LiteralPath $Archivo
if ($firma.Status -ne 'Valid' -or $firma.SignatureType -ne 'Authenticode' -or
    $firma.SignerCertificate.Thumbprint -ne $huella -or
    ($opciones.TimestampServer -and -not $firma.TimeStamperCertificate)) {
    throw 'Windows no pudo verificar la firma Authenticode solicitada.'
}
