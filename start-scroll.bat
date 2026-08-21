@echo off
setlocal EnableExtensions
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto :no_node
where pnpm >nul 2>nul
if errorlevel 1 goto :no_pnpm
if not exist "node_modules\next\dist\bin\next" goto :no_modules

echo.
echo   地狱变相图数字长卷
echo   本地地址: http://127.0.0.1:3000/
echo   关闭此窗口即可停止服务。
echo.
start "" /b cmd.exe /d /c "timeout /t 2 /nobreak >nul & explorer.exe http://127.0.0.1:3000/"
call pnpm dev --hostname 127.0.0.1 --port 3000
goto :done

:no_node
echo 未找到 Node.js。请先安装 Node.js 22 LTS，并重新打开此脚本。
goto :help

:no_pnpm
echo 未找到 pnpm。请在 PowerShell 运行：corepack enable
goto :help

:no_modules
echo 项目依赖尚未安装。请在 PowerShell 运行：pnpm install

:help
echo.
pause

:done
endlocal
