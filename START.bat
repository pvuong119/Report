@echo off
cd /d "%~dp0work-journal"
start "Work Journal Local" cmd /k "node tools/serve.mjs"
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:8765/
