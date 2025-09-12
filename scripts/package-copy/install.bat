@echo off
chcp 65001 > nul
setlocal enabledelayedexpansion

REM --- Variable Definitions ---
set "PLUGIN_ID=com.anta.cep"
REM Get the directory where the script is located
set "SCRIPT_DIR=%~dp0"
set "SRC_DIR=%SCRIPT_DIR%\%PLUGIN_ID%"

REM User's extension path (no admin rights required)
set "USER_DEST_DIR=%APPDATA%\Adobe\CEP\extensions"
REM System's extension path (for conflict checking)
set "SYSTEM_DEST_DIR=%CommonProgramFiles%\Adobe\CEP\extensions"

REM --- Main Logic ---
echo.
echo ==========================================================
echo           AI Plugin Installer (Windows)
echo ==========================================================
echo.
echo This script will perform the following actions:
echo 1. Enable Adobe CEP debug mode.
echo 2. Check for conflicting old versions in the system directory.
echo 3. Install the plugin to the current user's directory.
echo.

REM 1. Enable CEP Debug Mode (Modify Registry)
echo [1/3] Enabling CEP debug mode...
for /l %%v in (7,1,15) do (
    reg add "HKEY_CURRENT_USER\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_DWORD /d 1 /f > nul
)
echo      CEP debug mode has been enabled.
echo.

REM 2. Check for Conflicts
echo [2/3] Checking for conflicts...
if exist "%SYSTEM_DEST_DIR%\%PLUGIN_ID%" (
    echo [WARNING] A plugin with the same name was found in the system directory:
    echo      %SYSTEM_DEST_DIR%\%PLUGIN_ID%
    echo      This may cause version conflicts. It is recommended to manually delete it.
    echo.
) else (
    echo      No conflicts found in the system directory.
)
echo.

REM 3. Install the Plugin
echo [3/3] Installing the plugin to the user directory...
echo      Source: %SRC_DIR%
echo      Destination: %USER_DEST_DIR%\%PLUGIN_ID%
echo.

REM Ensure the destination directory exists
if not exist "%USER_DEST_DIR%" (
    mkdir "%USER_DEST_DIR%"
)

REM Use robocopy /mir for a clean copy
REM /MIR ensures the destination is an exact mirror of the source, deleting extra files.
robocopy "%SRC_DIR%" "%USER_DEST_DIR%\%PLUGIN_ID%" /MIR /E /NFL /NDL /NJH /NJS /nc /ns /np > nul

if !errorlevel! equ 0 (
    echo [SUCCESS] The plugin was installed successfully!
) else if !errorlevel! equ 1 (
	echo [SUCCESS] Plugin files were updated! (Some files were unchanged)
) else (
    echo [ERROR] File copy failed! Error code: !errorlevel!
    echo      Please check for sufficient permissions or if Illustrator is running.
)

echo.
echo ==========================================================
echo.
echo Installation complete! Please restart your Adobe Illustrator.
echo.
pause
exit
