
@echo off
title RailSync AI Launcher

cd /d "%~dp0"

echo Starting RailSync AI...

start "RailSync Backend" /D "%~dp0backend" cmd /k "venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8001"

start "RailSync Frontend" /D "%~dp0frontend" cmd /k "npm run dev -- --port 5173 --strictPort"

timeout /t 5 /nobreak >nul

start "" "http://localhost:5173"

echo RailSync AI launched.
