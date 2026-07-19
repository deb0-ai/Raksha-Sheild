@echo off
title Raksha Shield Services Launcher
echo ==================================================
echo 🛡️  RAKSHA SHIELD SERVICES LAUNCHER
echo ==================================================
echo.

:: Detect root directory
set "ROOT_DIR=%~dp0"
cd /d "%ROOT_DIR%"

:: Prepend portable Node.js and backend Python venv to PATH
echo [1/3] Configuring environment paths...
set "PATH=%ROOT_DIR%node-portable\node-v20.11.0-win-x64;%ROOT_DIR%backend\venv\Scripts;%PATH%"

:: Run the orchestrator script using venv python
echo [2/3] Checking python environment...
if exist "backend\venv\Scripts\python.exe" (
    set "PYTHON_EXEC=backend\venv\Scripts\python.exe"
) else (
    set "PYTHON_EXEC=python"
)

echo [3/3] Booting up Raksha Shield Platform...
"%PYTHON_EXEC%" main.py

echo.
echo ==================================================
echo Press any key to exit launcher wrapper...
pause >nul
