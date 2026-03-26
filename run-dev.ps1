# News-Analyzer Run Script (Local Dev)
$Host.UI.RawUI.WindowTitle = "News-Analyzer: Local Run"

Write-Host "Starting News-Analyzer Services..." -ForegroundColor Cyan

# Ensure the database is up to date
Write-Host "Checking Database schema..." -ForegroundColor Gray
pnpm --filter @workspace/db run push

# Run the Backend in a separate process or background
Write-Host "Updating Backend API..." -ForegroundColor Cyan
pnpm --filter @workspace/api-server run build
Write-Host "Starting Backend API on Port 5000..." -ForegroundColor Green
$env:PORT=5000
$backendProcess = Start-Process powershell -ArgumentList "-Command `"`$env:PORT=5000; node ./artifacts/api-server/dist/index.mjs`"" -PassThru -NoNewWindow

# Run the Frontend in the current window (blocking)
Write-Host "Starting Frontend UI on Port 3000..." -ForegroundColor Yellow
$env:PORT=3000
$env:BASE_PATH='/'
npx vite --config ./artifacts/fake-news-detector/vite.config.ts

# Kill the backend when the frontend is stopped
Stop-Process -Id $backendProcess.Id -ErrorAction SilentlyContinue
