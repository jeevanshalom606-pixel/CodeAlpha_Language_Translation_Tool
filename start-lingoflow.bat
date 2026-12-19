@echo off
title LingoFlow Launcher

echo Starting LingoFlow...

start "LingoFlow Backend" cmd /k "cd /d D:\codealpha projects\LingoFlow\backend && .venv\Scripts\activate && python -m uvicorn main:app --reload"

timeout /t 3 /nobreak >nul

start "LingoFlow Frontend" cmd /k "cd /d D:\codealpha projects\LingoFlow && npm run dev"

timeout /t 5 /nobreak >nul

start http://localhost:5173

echo LingoFlow is starting!