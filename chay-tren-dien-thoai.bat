@echo off
chcp 65001 >nul
REM Bam dup file nay (Windows) de mo chatbot tren dien thoai cung mang Wi-Fi.
REM Giu cua so nay mo trong luc dung. Dong cua so de tat.
cd /d "%~dp0"

set PY=
where python >nul 2>nul && set PY=python
if "%PY%"=="" (
  where py >nul 2>nul && set PY=py
)
if "%PY%"=="" (
  echo May chua co Python. Cai Python tu Microsoft Store ^(go "python" vao o tim kiem cua Microsoft Store^),
  echo hoac dung cach Netlify trong HUONG-DAN.md ^(khong can cai gi^).
  pause
  exit /b 1
)

set IP=
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
  if not defined IP set IP=%%a
)
set IP=%IP: =%
set PORT=8000

cls
echo ==============================================================
echo   WEB NOVAMALL DANG CHAY - GIU CUA SO NAY MO
echo ==============================================================
echo.
echo   Tren DIEN THOAI (cung Wi-Fi), mo trinh duyet va go:
echo.
echo     Ngau nhien : http://%IP%:%PORT%/
echo     Nhom 1     : http://%IP%:%PORT%/nhom-1.html
echo     Nhom 2     : http://%IP%:%PORT%/nhom-2.html
echo     Nhom 3     : http://%IP%:%PORT%/nhom-3.html
echo     Nhom 4     : http://%IP%:%PORT%/nhom-4.html
echo.
echo   Neu Windows hoi tuong lua (firewall): chon Allow / Cho phep.
echo   Muon tat: dong cua so nay.
echo ==============================================================
start "" "http://localhost:%PORT%/BAT-DAU.html?lan=%IP%:%PORT%"
%PY% -m http.server %PORT% --bind 0.0.0.0
