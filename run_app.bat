@echo off
title Student Analytics Launcher

echo ====================================================
echo   Starting Student Performance Analytics Platform
echo ====================================================

:: Start Backend Server
echo.
echo [1/2] Launching Backend API (Port 8000)...
:: Run from ROOT directory so 'backend' is treated as a package.
:: This fixes the "ImportError: attempted relative import..." issue.
start "Backend Server" cmd /k "call backend\venv\Scripts\activate && uvicorn backend.main:app --reload"

:: Start Frontend Server
echo [2/2] Launching Frontend Dashboard (Port 3000)...
start "Frontend Client" cmd /k "cd frontend && npm run dev"

echo.
echo ====================================================
echo   Servers launching in new windows... 
echo   - Frontend: http://localhost:3000
echo   - Backend:  http://localhost:8000
echo   (You can close this window now)
echo ====================================================
timeout /t 5
