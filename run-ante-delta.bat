@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Ante Delta - Local Preview

rem ============================================================
rem Ante Delta local development launcher
rem Place this .bat file in the project root, beside package.json.
rem Optionally set ANTE_DELTA_NODE_DIR to a portable Node.js folder.
rem ============================================================

set "PORTABLE_NODE=%ANTE_DELTA_NODE_DIR%"
set "NEXT_TELEMETRY_DISABLED=1"

echo.
echo  Ante Delta local preview
echo  ========================
echo.

rem Resolve the project relative to this batch file.
set "PROJECT_DIR=%~dp0"
if "%PROJECT_DIR:~-1%"=="\" set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"

rem Prefer the configured portable Node installation when it exists.
rem Put it at the BEGINNING of PATH so Windows does not select an older Node first.
if defined PORTABLE_NODE if exist "%PORTABLE_NODE%\node.exe" (
    set "PATH=%PORTABLE_NODE%;%PATH%"
)

rem Validate Node.js.
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js could not be found.
    echo.
    echo Install a supported Node.js LTS release and add it to PATH,
    echo or set ANTE_DELTA_NODE_DIR to a portable Node.js folder.
    goto :fail
)

rem Validate npm.
where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm could not be found, even though Node.js was detected.
    echo Reinstall Node.js or verify that npm.cmd exists beside node.exe.
    goto :fail
)

rem Validate the project folder.
if not exist "%PROJECT_DIR%\package.json" (
    echo [ERROR] Ante Delta's package.json was not found.
    echo.
    echo Checked:
    echo   %~dp0
    echo.
    echo Put this .bat file in the Ante Delta project root, beside package.json.
    goto :fail
)

cd /d "%PROJECT_DIR%"
if errorlevel 1 (
    echo [ERROR] Could not enter the project folder:
    echo   %PROJECT_DIR%
    goto :fail
)

echo Project:
echo   %CD%
echo.
echo Runtime:
node --version
call npm --version
if errorlevel 1 goto :fail
echo.

rem Keep dependencies synchronized with package.json and package-lock.json.
echo Checking project dependencies...
call npm install --no-audit --no-fund
if errorlevel 1 (
    echo.
    echo [ERROR] npm could not install or verify the project dependencies.
    echo Review the npm error shown above.
    goto :fail
)

rem Select the first free port from 3000 through 3010.
set "APP_PORT="
for /L %%P in (3000,1,3010) do (
    if not defined APP_PORT (
        netstat -ano | findstr /R /C:":%%P .*LISTENING" >nul 2>&1
        if errorlevel 1 set "APP_PORT=%%P"
    )
)

if not defined APP_PORT (
    echo [ERROR] Ports 3000 through 3010 are already in use.
    echo Close an existing development server and try again.
    goto :fail
)

echo.
echo Starting Ante Delta at:
echo   http://localhost:!APP_PORT!
echo.
echo Keep this window open while using the local preview.
echo Press Ctrl+C to stop the server.
echo.

rem Open the browser after the server has had a moment to start.
start "" cmd /c "timeout /t 3 /nobreak >nul & start "" http://localhost:!APP_PORT!"

call npm run dev -- --port !APP_PORT!
set "EXIT_CODE=!ERRORLEVEL!"

if not "!EXIT_CODE!"=="0" (
    echo.
    echo [ERROR] The development server stopped with exit code !EXIT_CODE!.
    goto :fail
)

goto :end

:fail
echo.
echo The local preview did not start.
echo The complete error should remain visible above.
echo.
pause
exit /b 1

:end
echo.
echo Ante Delta stopped normally.
pause
exit /b 0
