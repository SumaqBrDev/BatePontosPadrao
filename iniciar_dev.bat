@echo off
title Bate Pontos - Dev
echo Iniciando Backend e Frontend...
echo.

start "Backend - API (porta 3001)" cmd /k "cd /d C:\Jumper\BatePontos\backend && npm run dev"
timeout /t 3 /nobreak >nul
start "Frontend - App (porta 5173)" cmd /k "cd /d C:\Jumper\BatePontos\frontend && npm run dev"

echo.
echo ========================================
echo  Backend:  http://localhost:3001/health
echo  Frontend: http://localhost:5173
echo ========================================
echo.
pause
