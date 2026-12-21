[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$agent = "codex/work/gpt-6"

Push-Location $projectRoot
try {
    $config = Get-Content -LiteralPath "wix.config.json" -Raw | ConvertFrom-Json
    $siteId = [string]$config.siteId
    if ([string]::IsNullOrWhiteSpace($siteId)) {
        throw "wix.config.json does not contain a siteId."
    }

    Write-Host "Building the site..."
    & npm run build
    if ($LASTEXITCODE -ne 0) {
        throw "npm run build failed with exit code $LASTEXITCODE."
    }

    Write-Host "Preparing a complete Wix release..."
    $releaseOutput = & python "scripts/prepare-wix-release.py"
    if ($LASTEXITCODE -ne 0) {
        throw "Preparing the Wix release failed with exit code $LASTEXITCODE."
    }
    $release = ($releaseOutput -join "") | ConvertFrom-Json
    $zipPath = [string]$release.archive
    if (-not (Test-Path -LiteralPath $zipPath)) {
        throw "Prepared ZIP was not found: $zipPath"
    }

    Write-Host "Checking Wix CLI authentication..."
    $tokenOutput = @(& npx --yes @wix/cli@latest token 2>$null)
    $tokenExitCode = $LASTEXITCODE
    $tokenLine = @(
        $tokenOutput |
            ForEach-Object { [string]$_ } |
            Where-Object { $_ -match '^OauthNG\.JWS\.' } |
            Select-Object -Last 1
    )
    if ($tokenExitCode -ne 0 -or $tokenLine.Count -eq 0) {
        throw "Wix CLI is not logged in. Run 'npx --yes @wix/cli@latest login' once, then rerun this script."
    }
    $token = $tokenLine[0].Trim()

    $encodedAgent = [Uri]::EscapeDataString($agent)
    $url = "https://www.wixapis.com/headless-business-setup/v1/headless-business/$siteId/drop?campaign=mcp&agent=$encodedAgent"
    $form = "files=@$zipPath;filename=headless-static-site.zip"

    Write-Host ("Uploading {0} files ({1} MiB) to the existing Wix Headless site..." -f $release.fileCount, $release.siteMiB)
    $uploadOutput = & curl.exe --silent --show-error --fail-with-body --request POST $url --header "Authorization: Bearer $token" --form $form
    if ($LASTEXITCODE -ne 0) {
        throw "Wix upload failed. Curl exit code: $LASTEXITCODE."
    }
    $upload = ($uploadOutput -join "") | ConvertFrom-Json
    if ([string]::IsNullOrWhiteSpace([string]$upload.siteUrl)) {
        throw "Wix did not return a siteUrl: $($uploadOutput -join '')"
    }

    Write-Host "Verifying the live homepage..."
    $status = & curl.exe --location --silent --show-error --max-time 30 --output NUL --write-out "%{http_code}" ([string]$upload.siteUrl)
    if ($LASTEXITCODE -ne 0 -or [string]$status -ne "200") {
        throw "Upload returned $($upload.siteUrl), but homepage check returned HTTP $status."
    }

    Write-Host ""
    Write-Host "Published successfully:"
    Write-Host "  Site: $($upload.siteUrl)"
    Write-Host "  Files: $($release.fileCount)"
    Write-Host "  Wix upload ID: $($upload.uploadId)"
}
finally {
    Pop-Location
}

