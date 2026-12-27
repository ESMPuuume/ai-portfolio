@echo off
setlocal
cd /d "%~dp0"
set "PYTHONUTF8=1"
set "PYTHONDONTWRITEBYTECODE=1"
set "PY=python"
if exist "..\..\.speech\Scripts\python.exe" set "PY=..\..\.speech\Scripts\python.exe"
if exist "..\.venv\Scripts\python.exe" set "PY=..\.venv\Scripts\python.exe"
"%PY%" -V || (echo Please install Python 3.10 or later. & pause & exit /b 1)
echo Mountain classroom: http://127.0.0.1:8766/ - Ctrl+C to stop a standalone session.
"%PY%" -B -X utf8 m4\server.py --open
if errorlevel 1 pause
