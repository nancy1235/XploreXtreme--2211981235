@echo off
cd /d "%~dp0"
echo Starting NestJS Backend Server...
echo Server will run on http://localhost:3000
echo Press Ctrl+C to stop
npm run start:dev
pause
