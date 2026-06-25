@echo off
setlocal EnableDelayedExpansion

rem Full PATH for double-click from Desktop
set "PATH=C:\Windows\System32;C:\Windows;D:\npm;D:\;C:\Program Files\nodejs\;C:\Program Files (x86)\nodejs\;%APPDATA%\npm;%PATH%"

set "ROOT=%~dp0.."
cd /d "%ROOT%"
set "URL=http://localhost:3000/?action=nearby"

if not exist "%ROOT%\node_modules\" (
  echo [TimeWalker] First run: npm install...
  call npm.cmd install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo [ERROR] npm not found. Install Node.js: https://nodejs.org/
  pause
  exit /b 1
)

call :CheckUp
if %errorlevel% equ 0 (
  echo [TimeWalker] Server already running.
  goto OpenBrowser
)

netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul 2>&1
if %errorlevel% equ 0 (
  echo [ERROR] Port 3000 used by another app. Close it first.
  pause
  exit /b 1
)

echo [TimeWalker] Starting dev server...
echo Keep window "TimeWalker Dev" open.
start "TimeWalker Dev" /D "%ROOT%" cmd /k "title TimeWalker Dev && npm.cmd run dev"

echo [TimeWalker] Waiting...
set /a N=0
:WaitLoop
set /a N+=1
if !N! gtr 25 goto WaitFail
ping 127.0.0.1 -n 4 >nul
call :CheckUp
if %errorlevel% neq 0 goto WaitLoop
goto OpenBrowser

:WaitFail
echo [ERROR] Timeout. See errors in "TimeWalker Dev" window.
pause
exit /b 1

:OpenBrowser
echo [TimeWalker] Opening browser...
start "" "%URL%"
ping 127.0.0.1 -n 2 >nul
exit /b 0

:CheckUp
curl.exe -s -f -m 5 http://localhost:3000/ >nul 2>&1
exit /b %errorlevel%
