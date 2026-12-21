@echo off
setlocal
cd /d "%~dp0"
set "PYTHONUTF8=1"
set "PYTHONDONTWRITEBYTECODE=1"
set "PY=python"
if exist "..\.venv\Scripts\python.exe" set "PY=..\.venv\Scripts\python.exe"
"%PY%" -V || (echo Please install Python 3.10 or later. & pause & exit /b 1)
echo Open http://127.0.0.1:8765/ - press Ctrl+C to stop.
"%PY%" -X utf8 serve_local.py --open
if errorlevel 1 pause
