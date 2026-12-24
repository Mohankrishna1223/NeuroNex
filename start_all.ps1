# Start all NeuroNex services (Backend API + Patient Dashboard + Multi-Role Portal)
$root = $PSScriptRoot
$venvPython = Join-Path $root ".venv\Scripts\python.exe"

# 1. FastAPI Backend (port 8000)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\NeuroLensAI'; & '$venvPython' -m uvicorn backend:app --reload"

# 2. Patient Dashboard (port 5173)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\application_Layer\NeuroNex'; npm run dev"

# 3. Multi-Role Portal: Login, Admin, Labs & Radiologist (port 5174)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\application_Layer\hackathonmarshot'; npm run dev -- --port 5174"

Write-Host ""
Write-Host "NeuroNex services starting in separate windows:" -ForegroundColor Green
Write-Host "  Backend API      : http://127.0.0.1:8000/docs"
Write-Host "  Patient Dashboard: http://localhost:5173"
Write-Host "  Login / Admin / Labs / Radiologist: http://localhost:5174"
Write-Host ""
