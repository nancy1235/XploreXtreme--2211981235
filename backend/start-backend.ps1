# Start Backend Server Script
# This script sets up environment variables and starts the NestJS backend

Write-Host "Starting XploreXtreme Backend Server..." -ForegroundColor Green
Write-Host ""

# Load environment variables from .env file
if (Test-Path ".env") {
    Write-Host "Loading environment variables from .env file..." -ForegroundColor Yellow
    Get-Content .env | ForEach-Object {
        if ($_ -match '^([^=]+)=(.*)$') {
            $key = $matches[1].Trim()
            $value = $matches[2].Trim()
            [Environment]::SetEnvironmentVariable($key, $value, "Process")
            Write-Host "  ✓ Loaded $key" -ForegroundColor Gray
        }
    }
    Write-Host ""
}

# Check if PostgreSQL is accessible
Write-Host "Checking PostgreSQL connection..." -ForegroundColor Yellow
$dbUrl = [Environment]::GetEnvironmentVariable("DATABASE_URL", "Process")

if (-not $dbUrl -or $dbUrl -eq "your-database-url") {
    Write-Host "  ✗ ERROR: DATABASE_URL is not configured!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please update your .env file with your PostgreSQL credentials:" -ForegroundColor Yellow
    Write-Host "  DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/activity_project" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Common Laragon PostgreSQL settings:" -ForegroundColor Yellow
    Write-Host "  - Username: postgres" -ForegroundColor Gray
    Write-Host "  - Password: (empty) or 'root' or your custom password" -ForegroundColor Gray
    Write-Host "  - Port: 5432" -ForegroundColor Gray
    Write-Host "  - Database: activity_project (will be created automatically)" -ForegroundColor Gray
    Write-Host ""
    exit 1
}

Write-Host "  ✓ DATABASE_URL configured" -ForegroundColor Green
Write-Host ""

# Start the development server
Write-Host "Starting NestJS development server..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

npm run start:dev
