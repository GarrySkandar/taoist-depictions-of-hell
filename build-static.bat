@echo off
setlocal EnableExtensions
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto :no_node
where pnpm >nul 2>nul
if errorlevel 1 goto :no_pnpm

call pnpm install --frozen-lockfile
if errorlevel 1 goto :failed
call pnpm build
if errorlevel 1 goto :failed

echo.
echo 静态站点已生成：%CD%\out
echo 将 out 文件夹内的内容上传到任意静态网站根目录即可。
goto :done

:no_node
echo 未找到 Node.js。请先安装 Node.js 22 LTS。
goto :failed

:no_pnpm
echo 未找到 pnpm。请在 PowerShell 运行：corepack enable

:failed
echo.
pause

:done
endlocal
