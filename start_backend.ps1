# Financial Black Box — Backend Startup Script
# Run from repo root: .\start_backend.ps1
# MUST launch from backend\ directory so Python resolves the "app" package.

$ErrorActionPreference = "Stop"
$backendDir = Join-Path $PSScriptRoot "backend"

if (-not (Test-Path $backendDir)) {
    Write-Error "backend/ directory not found at: $backendDir"
    exit 1
}

Set-Location $backendDir

$uvicorn = Join-Path $backendDir ".venv\Scripts\uvicorn.exe"
if (-not (Test-Path $uvicorn)) {
    $uvicorn = "uvicorn"
    Write-Warning "Local .venv not found — falling back to system uvicorn."
}

Write-Host ""
Write-Host "  Financial Black Box — Backend" -ForegroundColor Cyan
Write-Host "  Starting on http://127.0.0.1:8000" -ForegroundColor Cyan
Write-Host "  API docs: http://127.0.0.1:8000/docs" -ForegroundColor DarkGray
Write-Host ""

& $uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
