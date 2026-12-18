@echo off
cd /d "%~dp0"
echo Starting CONSTELLATION dev server...
start "CONSTELLATION Server" cmd /k "npm.cmd run dev"
timeout /t 3 /nobreak >nul
start "" "http://localhost:5173/"
