$ErrorActionPreference = "Stop"

$keyStorePath = Join-Path $env:LOCALAPPDATA "PublicPulse\signing\publicpulse-upload.p12"
if (-not (Test-Path $keyStorePath)) {
    throw "Upload keystore not found. First run .\generate-play-upload-key.ps1."
}

$password = Read-Host "Enter the upload-key password" -AsSecureString
$passwordPointer = [IntPtr]::Zero
try {
    $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
    $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    $env:PUBLICPULSE_KEYSTORE_PATH = $keyStorePath
    $env:PUBLICPULSE_KEYSTORE_PASSWORD = $plainPassword
    $env:PUBLICPULSE_KEY_ALIAS = "publicpulse-upload"
    $env:PUBLICPULSE_KEY_PASSWORD = $plainPassword

    Push-Location $PSScriptRoot
    try {
        & .\gradlew.bat bundleRelease --no-daemon
        if ($LASTEXITCODE -ne 0) {
            throw "Play release bundle build failed. Check the Gradle output above."
        }
    }
    finally {
        Pop-Location
    }

    $builtBundle = Join-Path $PSScriptRoot "app\build\outputs\bundle\release\app-release.aab"
    if (-not (Test-Path $builtBundle)) {
        throw "Gradle completed without producing the expected Android App Bundle."
    }
    $jarsigner = Get-Command jarsigner.exe -ErrorAction SilentlyContinue
    $jarsignerPath = if ($jarsigner) { $jarsigner.Source }
    if (-not $jarsignerPath -and $env:JAVA_HOME) {
        $javaJarsigner = Join-Path $env:JAVA_HOME "bin\jarsigner.exe"
        if (Test-Path $javaJarsigner) {
            $jarsignerPath = $javaJarsigner
        }
    }
    if (-not $jarsignerPath) {
        throw "jarsigner was not found. Install a JDK to verify the app bundle."
    }
    & $jarsignerPath -verify $builtBundle
    if ($LASTEXITCODE -ne 0) {
        throw "The Android App Bundle signature could not be verified."
    }

    $outputDirectory = Join-Path $PSScriptRoot "..\apk"
    New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null
    $outputBundle = Join-Path $outputDirectory "PublicPulse-1.0.0.aab"
    Copy-Item -LiteralPath $builtBundle -Destination $outputBundle -Force
    Get-Item $outputBundle | Select-Object FullName, Length
}
finally {
    $env:PUBLICPULSE_KEYSTORE_PATH = $null
    $env:PUBLICPULSE_KEYSTORE_PASSWORD = $null
    $env:PUBLICPULSE_KEY_ALIAS = $null
    $env:PUBLICPULSE_KEY_PASSWORD = $null
    if ($passwordPointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    }
}
