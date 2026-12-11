$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Push-Location "$ProjectRoot/backend"
try {
    & .venv/Scripts/python.exe -m ruff check app tests alembic
    if ($LASTEXITCODE -ne 0) { throw "Ruff failed" }
    & .venv/Scripts/python.exe -m pytest -q
    if ($LASTEXITCODE -ne 0) { throw "Tests failed" }
    & .venv/Scripts/python.exe -m alembic upgrade head --sql | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Migration SQL generation failed" }
} finally { Pop-Location }
Push-Location "$ProjectRoot/frontend"
try {
    npm run typecheck
    if ($LASTEXITCODE -ne 0) { throw "TypeScript failed" }
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "Next.js build failed" }
} finally { Pop-Location }
