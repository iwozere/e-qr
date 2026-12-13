@echo off
cd /d "%~dp0"
call npm run build --workspace=packages/core || exit /b 1
call npm run dev --workspace=packages/web
