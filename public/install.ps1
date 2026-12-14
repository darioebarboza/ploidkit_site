# Installs ploid on Windows, then the Claude Code plugin it carries.
#
#   irm https://ploidkit.com/install.ps1 | iex
#
# Settings, all optional, as environment variables:
#   PLOID_VERSION=v0.1.0       a given version instead of the latest
#   PLOID_INSTALL_DIR=<dir>    where the binary goes (default %LOCALAPPDATA%\Programs\ploid)
#   PLOID_NO_SETUP=1           install the binary only; run `ploid setup` later
#   PLOID_BASE_URL=<url>       where to download from (default https://ploidkit.com)
#
# It downloads the archive for this system, checks it against the version's
# SHA256SUMS, and installs nothing if they differ. The folder is added to the
# user's PATH, because Claude Code's hooks call ploid.

& {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    # Windows PowerShell 5.1 may not offer TLS 1.2 by default.
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

    function Say([string]$text) { Write-Host "ploid: $text" }
    function Fail([string]$text) { throw "ploid: $text" }

    $base = if ($env:PLOID_BASE_URL) { $env:PLOID_BASE_URL.TrimEnd('/') } else { 'https://ploidkit.com' }
    $dir = if ($env:PLOID_INSTALL_DIR) { $env:PLOID_INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA 'Programs\ploid' }

    $arch = $null
    try { $arch = [string][System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture } catch { }
    if (-not $arch) { $arch = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE } }
    switch -Regex ($arch) {
        '^(X64|AMD64)$' { $arch = 'amd64' }
        '^ARM64$' { $arch = 'arm64' }
        default { Fail "$arch processors are not supported: ploid runs on amd64 and arm64" }
    }

    $tmp = Join-Path ([IO.Path]::GetTempPath()) ("ploid-" + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $tmp | Out-Null
    try {
        function Fetch([string]$url, [string]$file) {
            try { Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $file }
            catch { Fail "could not download ${url}: $($_.Exception.Message)" }
        }

        $version = $env:PLOID_VERSION
        if (-not $version) {
            Fetch "$base/downloads/VERSION" (Join-Path $tmp 'VERSION')
            $version = (Get-Content -Raw (Join-Path $tmp 'VERSION')).Trim()
        }
        if ($version -match '^\d+\.\d+\.\d+') { $version = "v$version" }
        if ($version -notmatch '^v\d+\.\d+\.\d+') { Fail "`"$version`" is not a version (vX.Y.Z)" }

        $archive = "ploid_${version}_windows_${arch}.zip"
        Say "downloading ploid $version for windows/$arch"
        Fetch "$base/downloads/$version/$archive" (Join-Path $tmp $archive)
        Fetch "$base/downloads/$version/SHA256SUMS" (Join-Path $tmp 'SHA256SUMS')

        $want = $null
        foreach ($line in Get-Content (Join-Path $tmp 'SHA256SUMS')) {
            $parts = $line -split '\s+', 2
            if ($parts.Count -eq 2 -and $parts[1].TrimStart('*') -eq $archive) { $want = $parts[0].ToLower() }
        }
        if (-not $want) { Fail "SHA256SUMS of $version does not list $archive" }
        $got = (Get-FileHash -Algorithm SHA256 (Join-Path $tmp $archive)).Hash.ToLower()
        if ($got -ne $want) { Fail "$archive does not match its checksum: nothing was installed" }

        Expand-Archive -Path (Join-Path $tmp $archive) -DestinationPath (Join-Path $tmp 'x') -Force
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
        $exe = Join-Path $dir 'ploid.exe'
        # A ploid.exe that is running cannot be overwritten, but it can be renamed.
        if (Test-Path $exe) {
            Remove-Item -Force "$exe.old" -ErrorAction SilentlyContinue
            Move-Item -Force $exe "$exe.old"
        }
        Copy-Item -Force (Join-Path $tmp 'x\ploid.exe') $exe
        Remove-Item -Force "$exe.old" -ErrorAction SilentlyContinue
        Say "installed ploid $(& $exe version) in $exe"
        Say "the license: $base/license"
    }
    finally {
        Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
    }

    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $entries = @($userPath -split ';' | Where-Object { $_ })
    if ($entries -notcontains $dir) {
        [Environment]::SetEnvironmentVariable('Path', (@($dir) + $entries) -join ';', 'User')
        Say "added $dir to your PATH; terminals opened from now on find ploid"
    }
    if (@($env:Path -split ';') -notcontains $dir) { $env:Path = "$dir;$env:Path" }
    $found = Get-Command ploid -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($found -and $found.Source -ne $exe) {
        Say "another ploid comes first on the PATH: $($found.Source). Remove it, or the hooks run that one."
    }

    if ($env:PLOID_NO_SETUP) {
        Say 'next: ploid setup, to install the Claude Code plugin'
        return
    }
    Say 'installing the Claude Code plugin (ploid setup)'
    & $exe setup
    if ($LASTEXITCODE -ne 0) { Fail "ploid setup failed; run it again once the problem is fixed" }
}
