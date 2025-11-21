# Activity Project - Development Startup Script
# Run this script to start both PostgreSQL and NestJS server

Write-Host "=== Activity Project Startup ===" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is running
Write-Host "Checking PostgreSQL status..." -ForegroundColor Yellow
$pgRunning = netstat -ano | Select-String ":5432" -Quiet

if (-not $pgRunning) {
    Write-Host "PostgreSQL is not running. Starting it now..." -ForegroundColor Red
    
    $pgCtlPath = "C:\laragon\bin\postgresql\postgresql-18.0-1-windows-x64-binaries\pgsql\bin\pg_ctl.exe"
    $pgDataPath = "C:\laragon\data\postgresql"
    
    & $pgCtlPath -D $pgDataPath start
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "PostgreSQL started successfully!" -ForegroundColor Green
    } else {
        Write-Host "Failed to start PostgreSQL. Exiting..." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "PostgreSQL is already running!" -ForegroundColor Green
}

Write-Host ""
Write-Host "Starting NestJS server..." -ForegroundColor Yellow
Write-Host "Swagger will be available at: http://localhost:3000/api" -ForegroundColor Cyan
Write-Host ""

# Start NestJS
npm run start:dev
