param([string]$PythonCommand = "python")
$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $ProjectRoot
try {
    if (-not (Test-Path .env)) {
        $bytes = [byte[]]::new(24)
        $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
        $rng.GetBytes($bytes)
        $rng.Dispose()
        $password = ([BitConverter]::ToString($bytes)).Replace("-", "").ToLowerInvariant()
        $content = [IO.File]::ReadAllText("$ProjectRoot/.env.example").Replace("replace-with-random-hex-password", $password)
        [IO.File]::WriteAllText("$ProjectRoot/.env", $content, [Text.UTF8Encoding]::new($false))
    }
    if (-not (Test-Path backend/.venv/Scripts/python.exe)) {
        & $PythonCommand -c "import sys; assert sys.version_info >= (3,12), 'Python 3.12+ required'"
        if ($LASTEXITCODE -ne 0) { throw "Python 3.12+ is required." }
        & $PythonCommand -m venv backend/.venv
        if ($LASTEXITCODE -ne 0) { throw "venv creation failed" }
    }
    & backend/.venv/Scripts/python.exe -m pip install -r backend/requirements-dev.lock -e 'backend[dev]'
    if ($LASTEXITCODE -ne 0) { throw "Backend installation failed" }
    Push-Location frontend
    try {
        npm ci --cache .npm-cache --registry https://registry.npmjs.org
        if ($LASTEXITCODE -ne 0) { throw "Frontend installation failed" }
    } finally { Pop-Location }
} finally { Pop-Location }
