#!/bin/bash
# Script de Instalação e Deploy no Servidor Ubuntu
# Execute com: sudo ./deploy/deploy.sh

set -e

# Cores para output
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Iniciando Deploy do Bate Pontos...${NC}"

# Verificar se está na pasta raiz
if [ ! -f "package.json" ]; then
    echo "❌ Erro: Execute este script na pasta raiz do projeto."
    exit 1
fi

# 1. Configuração de Variáveis de Ambiente
if [ ! -f "backend/.env" ]; then
    echo "⚠️  backend/.env não encontrado. Criando do exemplo..."
    cp backend/.env.example backend/.env
    echo "👉 EDITE o arquivo backend/.env com as credenciais reais."
fi

# Escolha do método de deploy
echo "❓ Escolha o método de deploy:"
echo "1) Manual (PM2 + Nginx)"
echo "2) Docker Compose (Recomendado)"
read -p "Opção: " DEPLOY_METHOD

if [ "$DEPLOY_METHOD" == "2" ]; then
    echo -e "${GREEN}🐳 Rodando via Docker Compose...${NC}"
    docker-compose up -d --build
    echo -e "${GREEN}✅ Deploy finalizado com Docker!${NC}"
else
    # 3. Backend Setup
    echo "⚙️  Configurando Backend..."
    cd backend
    npm install
    npx prisma generate
    npx prisma migrate deploy
    npm run build
    cd ..

    # 4. Frontend Setup
    echo "⚙️  Configurando Frontend..."
    cd frontend
    npm install
    npm run build
    cd ..

    # 5. Configurar Nginx
    echo "🌐 Configurando Nginx..."
    sudo cp deploy/nginx.conf /etc/nginx/sites-available/bate_pontos
    sudo ln -sf /etc/nginx/sites-available/bate_pontos /etc/nginx/sites-enabled/
    sudo rm -f /etc/nginx/sites-enabled/default
    sudo nginx -t
    sudo systemctl restart nginx

    # 6. Configurar PM2
    echo "🔄 Iniciando serviços com PM2..."
    sudo mkdir -p /var/log/pm2
    sudo chown -R $USER:$USER /var/log/pm2
    pm2 start deploy/ecosystem.config.js
    pm2 save
    
    echo -e "${GREEN}✅ Deploy Finalizado via PM2!${NC}"
fi

echo -e "🔒 Lembre-se de configurar o SSL rodando: ${GREEN}sudo certbot --nginx${NC} se necessário."
