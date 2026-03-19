@echo off
echo ==============================================
echo Iniciando Jumper Bate Pontos (Modo Dev)
echo ==============================================

if not exist "backend\.env" (
    echo [ERRO] O arquivo backend\.env nao foi encontrado! 
    echo Por favor, renomeie .env.example para .env e preencha a DATABASE_URL antes de iniciar.
    pause
    exit /b
)

echo Iniciando Backend na porta 3001...
start cmd /k "cd backend && npx prisma generate && npm run dev"

echo Iniciando Frontend Vite...
start cmd /k "cd frontend && npm run dev"

echo ==============================================
echo Servidores iniciados em novas janelas!
echo Acesse o frontend em: http://localhost:5173
echo ==============================================
pause
