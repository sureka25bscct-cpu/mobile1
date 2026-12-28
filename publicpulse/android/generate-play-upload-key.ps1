$ErrorActionPreference = "Stop"

$keyTool = Get-Command keytool.exe -ErrorAction SilentlyContinue
$keyToolPath = if ($keyTool) { $keyTool.Source }
if (-not $keyToolPath -and $env:JAVA_HOME) {
    $javaKeyTool = Join-Path $env:JAVA_HOME "bin\keytool.exe"
    if (Test-Path $javaKeyTool) {
        $keyToolPath = $javaKeyTool
    }
}
if (-not $keyToolPath) {
    throw "keytool was not found. Install a JDK and set JAVA_HOME."
}

$keyDirectory = Join-Path $env:LOCALAPPDATA "PublicPulse\signing"
$keyStorePath = Join-Path $keyDirectory "publicpulse-upload.p12"
if (Test-Path $keyStorePath) {
    throw "An upload key already exists at $keyStorePath. It will not be overwritten."
}

New-Item -ItemType Directory -Force -Path $keyDirectory | Out-Null
$password = Read-Host "Create a strong upload-key password and save it in a password manager" -AsSecureString
$confirmation = Read-Host "Enter the same upload-key password again" -AsSecureString
$passwordPointer = [IntPtr]::Zero
$confirmationPointer = [IntPtr]::Zero

try {
    $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
    $confirmationPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($confirmation)
    $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    $confirmedPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($confirmationPointer)
    if ($plainPassword -cne $confirmedPassword) {
        throw "The passwords did not match. No upload key was created."
    }
    if ($plainPassword.Length -lt 12) {
        throw "Use an upload-key password with at least 12 characters."
    }

    $env:PUBLICPULSE_UPLOAD_PASSWORD = $plainPassword
    & $keyToolPath -genkeypair -v `
        -keystore $keyStorePath `
        -storetype PKCS12 `
        -alias publicpulse-upload `
        -keyalg RSA `
        -keysize 2048 `
        -validity 10000 `
        -dname "CN=PublicPulse Upload" `
        -storepass:env PUBLICPULSE_UPLOAD_PASSWORD `
        -keypass:env PUBLICPULSE_UPLOAD_PASSWORD
    if ($LASTEXITCODE -ne 0) {
        throw "Upload-key creation failed. Check the keytool output above."
    }
}
finally {
    $env:PUBLICPULSE_UPLOAD_PASSWORD = $null
    if ($passwordPointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    }
    if ($confirmationPointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($confirmationPointer)
    }
}

Write-Output "Upload keystore created at $keyStorePath"
Write-Output "Back up this keystore and its password securely. Do not commit the keystore."
