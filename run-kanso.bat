@echo off
title Kanso V5 — Workflow Deduplication Agent
echo.
echo  ╔═══════════════════════════════════════╗
echo  ║   KANSO V5 — Starting Application...  ║
echo  ╚═══════════════════════════════════════╝
echo.

cd /d "%~dp0"

:: Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH.
    echo Please install Python 3.10+ from https://python.org
    pause
    exit /b 1
)

:: Check Node
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js 18+ from https://nodejs.org
    pause
    exit /b 1
)

:: Install Python dependencies
echo [1/3] Installing Python dependencies...
pip install -r backend\requirements.txt --quiet 2>nul

:: Install Node dependencies
echo [2/3] Installing Node dependencies...
if not exist "node_modules" (
    call npm install --silent 2>nul
)

:: Launch Electron (which auto-starts the backend)
echo [3/3] Launching Kanso...
echo.
call npx electron .
