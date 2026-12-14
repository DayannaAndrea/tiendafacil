@echo off
chcp 65001 >nul
title TiendaFácil
cd /d "%~dp0"
echo ==========================================
echo   TiendaFácil - Inventario y ventas
echo ==========================================
where node >nul 2>nul
if errorlevel 1 (
  echo No se encontró Node.js. Instálelo desde https://nodejs.org y vuelva a intentarlo.
  pause
  exit /b 1
)
if not exist ".env" (
  copy ".env.ejemplo" ".env" >nul
  echo Se creó el archivo .env. Escriba la contraseña de MySQL en BD_CONTRASENA y vuelva a ejecutar.
  notepad ".env"
  pause
  exit /b 0
)
if not exist "node_modules" (
  echo Instalando dependencias por primera vez...
  call npm install --omit=dev
)
start "" http://localhost:3000
call npm start
pause
