@echo off
TITLE ATS V8 - AI Recruitment System Launcher
SETLOCAL

:: Check if Node.js is in common locations
SET "NODE_PATH=C:\Program Files\nodejs"
IF EXIST "%NODE_PATH%\node.exe" (
    SET "PATH=%NODE_PATH%;%PATH%"
)

:: Verify Node version
node -v >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [LOI] Khong tim thay Node.js tren may tinh cua anh.
    echo Vui long tai va cai dat tai: https://nodejs.org/
    pause
    exit /b
)

echo [OK] Node.js da san sang!
echo [OK] Dang khoi dong ATS V8 (Next.js & Supabase)...
echo.
echo === DE MO TRINH DUYET VAO: http://localhost:3000 ===
echo.

:: Run the development server
npm run dev

IF %ERRORLEVEL% NEQ 0 (
    echo [LOI] Co loi xay ra khi chay npm run dev.
    echo Thu chay cau lenh 'npm install' truoc neu day la lan dau.
    pause
)
