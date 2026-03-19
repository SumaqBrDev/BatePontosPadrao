#!/bin/bash
# Script de Instalação e Deploy no Servidor Ubuntu (GCP)
# Execute com: sudo ./deploy.sh

set -e

echo "🚀 Iniciando Deploy do Bate Pontos..."

# 1. Instalar Dependências do Sistema
echo "📦 Instalando Node.js, NPM, Nginx e PM2..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs nginx curl
sudo npm install -g pm2

# 2. Criar Diretórios
echo "📁 Preparando diretórios..."
sudo mkdir -p /var/www/jumper_bate_pontos
# (Considere clonar o repositório git agora)
# sudo git clone https://github.com/SumaqBrDev/jumper_bate_pontos /var/www/jumper_bate_pontos

cd /var/www/jumper_bate_pontos

# 3. Backend Setup
echo "⚙️  Configurando Backend..."
cd backend
npm ci
npx prisma generate
npx prisma migrate deploy # Aplica migrations pendentes
npm run build
cd ..

# 4. Frontend Setup
echo "⚙️  Configurando Frontend..."
cd frontend
npm ci
# A URL da API no .env de produção do frontend não tem prefixo localhost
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
pm2 startup | tail -n 1 > pm2_startup.sh
sudo bash pm2_startup.sh

# 7. SSL via Certbot (Recomendado)
echo "🔒 Configure o SSL manualmente rodando:"
echo "sudo apt install certbot python3-certbot-nginx"
echo "sudo certbot --nginx -d pontos.jumperescola.com.br"

echo "✅ Deploy Finalizado!"
