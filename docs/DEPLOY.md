# Guia de Deploy em Produção — Bate Pontos Padrão

> **Versão:** 1.0.0  
> **Última atualização:** 18/07/2026  
> **Projeto:** BatePontosPadrao (Jumper Pomerode / StratAi)  
> **Stack:** React 19 + Vite 8 + TypeScript (Frontend) | Node.js 20 + Express 4 + TypeScript + Prisma 5 (Backend) | PostgreSQL 15 + Nginx + PM2 (Produção)

---

## 📋 Índice

1. [Arquitetura de Produção](#1-arquitetura-de-produção)
2. [Pré-requisitos do Servidor](#2-pré-requisitos-do-servidor)
3. [Configuração do Ubuntu Server](#3-configuração-do-ubuntu-server)
4. [Setup do PostgreSQL](#4-setup-do-postgresql)
5. [Deploy do Backend (PM2 + Node.js)](#5-deploy-do-backend-pm2--nodejs)
6. [Deploy do Frontend (Build Estático + Nginx)](#6-deploy-do-frontend-build-estático--nginx)
7. [Configuração do Nginx (Reverse Proxy + SSL)](#7-configuração-do-nginx-reverse-proxy--ssl)
8. [SSL com Certbot (Let's Encrypt)](#8-ssl-com-certbot-lets-encrypt)
9. [Variáveis de Ambiente (Produção)](#9-variáveis-de-ambiente-produção)
10. [Gerenciamento de Processos com PM2](#10-gerenciamento-de-processos-com-pm2)
11. [Health Checks e Monitoramento](#11-health-checks-e-monitoramento)
12. [Deploy no Netlify (Frontend - Preview + Produção)](#12-deploy-no-netlify-frontend---preview--produção)
13. [Deploy no Render (Backend - Alternativa)](#13-deploy-no-render-backend---alternativa)
14. [Procedimentos de Rollback](#14-procedimentos-de-rollback)
15. [Estratégia de Backup](#15-estratégia-de-backup)
16. [Troubleshooting Comum](#16-troubleshooting-comum)
17. [Checklist de Deploy](#17-checklist-de-deploy)

---

## 1. Arquitetura de Produção

```mermaid
graph TB
    subgraph "Internet"
        Client[Cliente - Navegador]
    end

    subgraph "Servidor Ubuntu (Produção)"
        Nginx[Nginx :80/:443<br/>Reverse Proxy + SSL + Static Files]
        
        subgraph "PM2 Cluster Mode"
            PM2[PM2 Process Manager]
            Node1[Node.js Worker 1 :3001]
            Node2[Node.js Worker 2 :3001]
            NodeN[Node.js Worker N :3001]
        end
        
        Postgres[(PostgreSQL 15<br/>localhost:5432)]
        
        Certbot[Certbot<br/>Renovação Automática SSL]
    end

    subgraph "Serviços Externos (Opcional)"
        Netlify[Netlify CDN<br/>Frontend Preview/Prod]
        Render[Render.com<br/>Backend Alternativo]
        Neon[Neon.tech<br/>PostgreSQL Serverless]
    end

    Client -->|HTTPS| Nginx
    Nginx -->|/api/*| PM2
    PM2 --> Node1
    PM2 --> Node2
    PM2 --> NodeN
    Node1 --> Postgres
    Node2 --> Postgres
    NodeN --> Postgres
    Nginx -->|/* (Static)| FrontendFiles[/var/www/batepontos/frontend/dist]
    Certbot --> Nginx
    
    style Nginx fill:#e1f5fe
    style PM2 fill:#fff3e0
    style Postgres fill:#f3e5f5
    style Certbot fill:#e8f5e9
```

### Fluxo de Requisição

```
┌─────────────────────────────────────────────────────────────────┐
│                        REQUISIÇÃO HTTPS                         │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  NGINX (Porta 443)                                              │
│  ├─ SSL Termination (Certbot/Let's Encrypt)                    │
│  ├─ Security Headers (HSTS, CSP, X-Frame-Options, etc.)        │
│  ├─ Gzip / Brotli Compression                                  │
│  ├─ Rate Limiting (opcional, complementar ao backend)          │
│  └─ Routing:                                                   │
│       ├── /api/*     ──────▶ PM2 Cluster (localhost:3001)      │
│       ├── /health    ──────▶ PM2 Health Check                  │
│       └── /* (static) ────▶ /var/www/batepontos/frontend/dist  │
└─────────────────────────────────────────────────────────────────┘
                                │
                    ┌───────────┴───────────┐
                    ▼                       ▼
            ┌─────────────┐         ┌─────────────┐
            │  Worker 1   │         │  Worker N   │
            │  Node.js    │  ...    │  Node.js    │
            │  :3001      │         │  :3001      │
            └──────┬──────┘         └──────┬──────┘
                   │                       │
                   └───────────┬───────────┘
                               ▼
                    ┌─────────────────────┐
                    │   PostgreSQL 15     │
                    │   localhost:5432    │
                    │   DB: bate_pontos   │
                    └─────────────────────┘
```

---

## 2. Pré-requisitos do Servidor

| Componente | Versão Mínima | Recomendada | Observações |
|------------|---------------|-------------|-------------|
| **OS** | Ubuntu 22.04 LTS | Ubuntu 24.04 LTS | Server edition |
| **CPU** | 2 vCPU | 4+ vCPU | PM2 cluster mode usa todos os cores |
| **RAM** | 4 GB | 8+ GB | Node.js + PostgreSQL + Nginx |
| **Disco** | 50 GB SSD | 100+ GB SSD | Backups + logs + uploads |
| **Node.js** | 20 LTS | 20.x (latest LTS) | Via NodeSource |
| **PostgreSQL** | 15 | 15+ | `postgresql-contrib` para extensões |
| **Nginx** | 1.22+ | Latest stable | Mainline ou stable |
| **PM2** | Latest | Latest global | `npm install -g pm2` |
| **Certbot** | Latest | Latest | `snap install certbot --classic` |

### Portas Necessárias

| Porta | Protocolo | Serviço | Origem |
|-------|-----------|---------|--------|
| 22 | TCP | SSH | Admin (restrito por IP) |
| 80 | TCP | HTTP (redirect → HTTPS) | Internet |
| 443 | TCP | HTTPS (Nginx) | Internet |
| 5432 | TCP | PostgreSQL | Localhost apenas (firewall) |
| 3001 | TCP | Node.js (PM2) | Localhost apenas (Nginx proxy) |

---

## 3. Configuração do Ubuntu Server

### 3.1 Atualização Inicial e Pacotes Base

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Pacotes essenciais
sudo apt install -y curl git nginx postgresql postgresql-contrib \
    build-essential software-properties-common \
    ufw fail2ban htop net-tools

# Configurar timezone
sudo timedatectl set-timezone America/Sao_Paulo
```

### 3.2 Configurar Firewall (UFW)

```bash
# Política padrão
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Permitir SSH (restringir por IP se possível)
sudo ufw allow from SEU_IP_ADMIN to any port 22

# HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Ativar
sudo ufw enable
sudo ufw status verbose
```

### 3.3 Instalar Node.js 20 (NodeSource)

```bash
# Adicionar repositório NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Instalar
sudo apt install -y nodejs

# Verificar
node --version   # v20.x.x
npm --version    # 10.x.x

# Instalar PM2 globalmente
sudo npm install -g pm@latest pm2@latest

# Configurar PM2 startup (auto-início no boot)
pm2 startup systemd -u $USER --hp $HOME
# Execute o comando que o PM2 retornar (ex: sudo env PATH=... pm2 startup systemd -u ubuntu --hp /home/ubuntu)
```

### 3.4 Configurar Usuário de Deploy (Opcional mas Recomendado)

```bash
# Criar usuário dedicado
sudo adduser --disabled-password --gecos "" deploy
sudo usermod -aG sudo deploy

# Configurar SSH key para deploy
sudo mkdir -p /home/deploy/.ssh
sudo cp ~/.ssh/authorized_keys /home/deploy/.ssh/
sudo chown -R deploy:deploy /home/deploy/.ssh
sudo chmod 700 /home/deploy/.ssh
sudo chmod 600 /home/deploy/.ssh/authorized_keys
```

---

## 4. Setup do PostgreSQL

### 4.1 Configuração Inicial

```bash
# Iniciar e habilitar serviço
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Acessar como postgres
sudo -u postgres psql
```

### 4.2 Criar Banco e Usuário de Aplicação

```sql
-- Dentro do psql (sudo -u postgres psql)

-- Criar banco
CREATE DATABASE bate_pontos;

-- Criar usuário da aplicação
CREATE USER batepontos_app WITH ENCRYPTED PASSWORD 'SENHA_FORTE_AQUI';

-- Conceder privilégios
GRANT ALL PRIVILEGES ON DATABASE bate_pontos TO batepontos_app;

-- Conectar ao banco criado
\c bate_pontos

-- Conceder privilégios no schema public
GRANT ALL ON SCHEMA public TO batepontos_app;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO batepontos_app;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO batepontos_app;

-- Default privileges para futuras tabelas
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO batepontos_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO batepontos_app;

\q
```

### 4.3 Configurar PostgreSQL para Conexões Locais

```bash
# Editar postgresql.conf
sudo nano /etc/postgresql/15/main/postgresql.conf

# Ajustar (descomentar e modificar):
# listen_addresses = 'localhost'          # Apenas local
# max_connections = 200                   # Ajustar conforme RAM
# shared_buffers = 256MB                  # ~25% RAM
# effective_cache_size = 1GB              # ~50-75% RAM
# maintenance_work_mem = 64MB
# work_mem = 4MB

# Editar pg_hba.conf para autenticação md5 local
sudo nano /etc/postgresql/15/main/pg_hba.conf

# Garantir que linhas locais usem md5:
# local   all             all                                     md5
# host    all             all             127.0.0.1/32            md5
# host    all             all             ::1/128                 md5

# Reiniciar
sudo systemctl restart postgresql
```

### 4.4 Testar Conexão

```bash
# Testar como usuário da aplicação
psql -h localhost -U batepontos_app -d bate_pontos -c "SELECT version();"
```

---

## 5. Deploy do Backend (PM2 + Node.js)

### 5.1 Estrutura de Diretórios

```bash
# Como usuário deploy (ou seu usuário)
sudo mkdir -p /var/www/batepontos
sudo chown -R deploy:deploy /var/www/batepontos
cd /var/www/batepontos
```

### 5.2 Clonar Repositório

```bash
# Clonar (ajuste URL do seu repositório)
git clone git@github.com:SumaqBrDev/BatePontosPadrao.git .
# Ou se usar HTTPS com token:
# git clone https://github.com/SumaqBrDev/BatePontosPadrao.git .
```

### 5.3 Configurar Variáveis de Ambiente (Backend)

```bash
cd /var/www/batepontos/backend

# Copiar exemplo e editar
cp .env.example .env.production
nano .env.production
```

**Conteúdo de `.env.production`:**

```env
# -----------------------------------------------------------------------
# SERVIDOR
# -----------------------------------------------------------------------
NODE_ENV=production
PORT=3001

# -----------------------------------------------------------------------
# BANCO DE DADOS (PostgreSQL Local)
# -----------------------------------------------------------------------
DATABASE_URL="postgresql://batepontos_app:SENHA_FORTE_AQUI@localhost:5432/bate_pontos?schema=public"

# -----------------------------------------------------------------------
# AUTENTICAÇÃO JWT
# Gere secrets com: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
# -----------------------------------------------------------------------
JWT_ACCESS_SECRET="SEU_ACCESS_SECRET_64_CHARS_HEX_AQUI"
JWT_REFRESH_SECRET="SEU_REFRESH_SECRET_64_CHARS_HEX_AQUI"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# -----------------------------------------------------------------------
# CORS - Origens permitidas (produção + localhost para testes)
# -----------------------------------------------------------------------
CORS_ORIGINS="https://seudominio.com.br,https://www.seudominio.com.br,http://localhost:5173"

# -----------------------------------------------------------------------
# FRONTEND URL (para links em emails, reset senha, etc.)
# -----------------------------------------------------------------------
FRONTEND_URL="https://seudominio.com.br"
```

> ⚠️ **Segurança:** Nunca commite `.env.production`. Use `.env.example` como template. Mantenha secrets fora do Git.

### 5.4 Build e Migrações

```bash
# Instalar dependências
npm ci --production=false  # Inclui devDependencies para build

# Gerar Prisma Client
npx prisma generate

# Executar migrações em produção (não usa migrate dev)
npx prisma migrate deploy

# Build TypeScript
npm run build

# Verificar build
ls -la dist/
# Deve conter server.js e demais arquivos compilados
```

### 5.5 Configurar PM2 (ecosystem.config.js)

O projeto já possui `deploy/ecosystem.config.js`. Copie para a raiz do backend:

```bash
cp /var/www/batepontos/deploy/ecosystem.config.js /var/www/batepontos/backend/ecosystem.config.js
```

**Conteúdo do `ecosystem.config.js`:**

```javascript
module.exports = {
  apps: [
    {
      name: 'bate-pontos-backend',
      script: 'dist/server.js',
      cwd: '/var/www/batepontos/backend',
      instances: 'max',           // Cluster mode: 1 worker por CPU core
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      // Logs
      log_file: '/var/log/pm2/bate-pontos-backend-combined.log',
      out_file: '/var/log/pm2/bate-pontos-backend-out.log',
      error_file: '/var/log/pm2/bate-pontos-backend-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      max_memory_restart: '500M',  // Restart se passar de 500MB
      // Watch & reload (desativado em produção)
      watch: false,
      // Graceful reload
      wait_ready: true,
      listen_timeout: 10000,
      kill_timeout: 5000,
      // Restart policy
      max_restarts: 10,
      min_uptime: '30s',
      restart_delay: 5000,
    },
  ],
};
```

### 5.6 Criar Diretório de Logs e Iniciar

```bash
# Criar diretório de logs
sudo mkdir -p /var/log/pm2
sudo chown -R deploy:deploy /var/log/pm2

# Iniciar aplicação com PM2
cd /var/www/batepontos/backend
pm2 start ecosystem.config.js --env production

# Salvar configuração para auto-start no boot
pm2 save

# Verificar status
pm2 status
pm2 logs bate-pontos-backend --lines 50
```

### 5.7 Verificar Health Check

```bash
# Testar endpoint de saúde
curl http://localhost:3001/health

# Resposta esperada:
# {"status":"ok","timestamp":"2026-07-18T...","environment":"production"}
```

---

## 6. Deploy do Frontend (Build Estático + Nginx)

### 6.1 Build de Produção

```bash
cd /var/www/batepontos/frontend

# Configurar variável de ambiente de produção
cat > .env.production << 'EOF'
VITE_API_URL=https://seudominio.com.br/api
EOF

# Instalar dependências e build
npm ci
npm run build

# Verificar output
ls -la dist/
# Deve conter: index.html, assets/ (js, css), etc.
```

### 6.2 Configurar Diretório de Serviço Estático

```bash
# Criar diretório servido pelo Nginx
sudo mkdir -p /var/www/batepontos/frontend
sudo chown -R deploy:deploy /var/www/batepontos/frontend

# Copiar build para local servido pelo Nginx
cp -r dist/* /var/www/batepontos/frontend/
```

> **Nota:** Em deploys futuros, use `rsync` para deploy atômico:
> ```bash
> rsync -avz --delete dist/ /var/www/batepontos/frontend/
> ```

---

## 7. Configuração do Nginx (Reverse Proxy + SSL)

### 7.1 Configuração Principal

O projeto já possui `deploy/nginx.conf`. Copie e adapte:

```bash
sudo cp /var/www/batepontos/deploy/nginx.conf /etc/nginx/sites-available/batepontos
sudo ln -sf /etc/nginx/sites-available/batepontos /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
```

**Conteúdo de `/etc/nginx/sites-available/batepontos`:**

```nginx
# Upstream para o backend (PM2 cluster)
upstream batepontos_backend {
    server 127.0.0.1:3001;
    # Se usar múltiplos workers PM2 no mesmo host, o Nginx faz round-robin
    keepalive 32;
}

# Rate limiting zones (opcional, complementar ao backend)
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=100r/s;
limit_req_zone $binary_remote_addr zone=login_limit:10m rate=5r/s;

server {
    listen 80;
    listen [::]:80;
    server_name seudominio.com.br www.seudominio.com.br;

    # Redirect todo HTTP para HTTPS (exceto desafios ACME)
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
        allow all;
    }

    location / {
        return 301 https://$server_name$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name seudominio.com.br www.seudominio.com.br;

    # === SSL (preenchido pelo Certbot) ===
    # ssl_certificate /etc/letsencrypt/live/seudominio.com.br/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/seudominio.com.br/privkey.pem;
    # include /etc/letsencrypt/options-ssl-nginx.conf;
    # ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # === Security Headers ===
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
    # HSTS (ative após confirmar SSL funcionando)
    # add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

    # === CSP (Content Security Policy) - Ajuste conforme necessidade ===
    # add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://seudominio.com.br;" always;

    # === Gzip / Brotli ===
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json application/xml application/rss+xml application/vnd.ms-fontobject application/x-font-ttf font/opentype image/svg+xml;

    # Brotli (se módulo instalado: nginx-module-brotli)
    # brotli on;
    # brotli_types text/plain text/css application/javascript application/json;

    # === Root para arquivos estáticos do frontend ===
    root /var/www/batepontos/frontend;
    index index.html;

    # === Logs ===
    access_log /var/log/nginx/batepontos_access.log combined;
    error_log /var/log/nginx/batepontos_error.log warn;

    # === API Backend (Proxy para PM2) ===
    location /api/ {
        # Rate limiting para API
        limit_req zone=api_limit burst=200 nodelay;

        proxy_pass http://batepontos_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts
        proxy_connect_timeout 30s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;

        # Buffers
        proxy_buffering on;
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
    }

    # === Login endpoint - rate limit mais restritivo ===
    location /api/auth/login {
        limit_req zone=login_limit burst=10 nodelay;
        proxy_pass http://batepontos_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # === Health Check (sem rate limit, sem auth) ===
    location /health {
        proxy_pass http://batepontos_backend/health;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        access_log off;
    }

    # === Arquivos Estáticos (Frontend SPA) ===
    location / {
        try_files $uri $uri/ /index.html;

        # Cache agressivo para assets com hash (Vite gera hash no nome)
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|webp|avif)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
            access_log off;
        }

        # Service Worker (se usar PWA)
        location /sw.js {
            add_header Cache-Control "no-cache, no-store, must-revalidate";
        }
    }

    # === Bloquear acesso a arquivos sensíveis ===
    location ~ /\.(env|git|htaccess|htpasswd) {
        deny all;
        access_log off;
        log_not_found off;
    }

    # === Bloquear backup/dump files ===
    location ~* \.(sql|dump|bak|backup)$ {
        deny all;
        access_log off;
        log_not_found off;
    }
}
```

### 7.2 Testar e Recarregar Nginx

```bash
# Testar configuração
sudo nginx -t

# Recarregar
sudo systemctl reload nginx

# Verificar status
sudo systemctl status nginx
```

---

## 8. SSL com Certbot (Let's Encrypt)

### 8.1 Instalar Certbot

```bash
# Via snap (recomendado no Ubuntu 22.04+)
sudo snap install core
sudo snap refresh core
sudo snap install --classic certbot
sudo ln -sf /snap/bin/certbot /usr/bin/certbot
```

### 8.2 Obter Certificado

```bash
# Parar nginx temporariamente (se porta 80 ocupada)
# sudo systemctl stop nginx

# Obter certificado (modo standalone usa porta 80)
sudo certbot certonly --standalone \
    -d seudominio.com.br \
    -d www.seudominio.com.br \
    --email seu-email@dominio.com \
    --agree-tos \
    --no-eff-email

# OU modo webroot (nginx rodando):
# sudo certbot certonly --webroot \
#     -w /var/www/certbot \
#     -d seudominio.com.br -d www.seudominio.com.br
```

### 8.3 Configurar Renovação Automática

```bash
# Testar renovação
sudo certbot renew --dry-run

# Verificar timer systemd (já instalado pelo snap)
systemctl list-timers | grep certbot

# O certbot snap instala um timer que roda 2x/dia automaticamente
```

### 8.4 Atualizar Nginx com Caminhos SSL

Após obter certificados, edite `/etc/nginx/sites-available/batepontos` e descomente/ajuste as linhas SSL:

```nginx
ssl_certificate /etc/letsencrypt/live/seudominio.com.br/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/seudominio.com.br/privkey.pem;
include /etc/letsencrypt/options-ssl-nginx.conf;
ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
```

> **Nota:** O `ssl_dhparams.pem` é gerado automaticamente pelo Certbot na primeira emissão. Se não existir: `sudo openssl dhparam -out /etc/letsencrypt/ssl-dhparams.pem 2048`

### 8.5 Recarregar Nginx e Testar

```bash
sudo nginx -t && sudo systemctl reload nginx

# Testar SSL
curl -I https://seudominio.com.br/health
# Deve retornar 200 OK com headers de segurança

# Testar no SSL Labs: https://www.ssllabs.com/ssltest/analyze.html?d=seudominio.com.br
```

---

## 9. Variáveis de Ambiente (Produção)

### 9.1 Backend (.env.production)

| Variável | Obrigatória | Exemplo | Descrição |
|----------|-------------|---------|-----------|
| `NODE_ENV` | ✅ | `production` | Modo produção |
| `PORT` | ✅ | `3001` | Porta do servidor Node |
| `DATABASE_URL` | ✅ | `postgresql://user:pass@localhost:5432/db` | Conexão Prisma |
| `JWT_ACCESS_SECRET` | ✅ | `hex-64-chars` | Secret access token (15min) |
| `JWT_REFRESH_SECRET` | ✅ | `hex-64-chars` | Secret refresh token (7d) |
| `JWT_ACCESS_EXPIRY` | | `15m` | Expiração access token |
| `JWT_REFRESH_EXPIRY` | | `7d` | Expiração refresh token |
| `CORS_ORIGINS` | ✅ | `https://app.exemplo.com,https://admin.exemplo.com` | Origens CORS permitidas |
| `FRONTEND_URL` | | `https://app.exemplo.com` | URL frontend para emails/links |

### 9.2 Frontend (.env.production)

| Variável | Obrigatória | Exemplo | Descrição |
|----------|-------------|---------|-----------|
| `VITE_API_URL` | ✅ | `https://api.exemplo.com` | URL base da API (sem `/api` no final) |

### 9.3 Gerar Secrets Seguros

```bash
# JWT Secrets (64 chars hex = 32 bytes = 256 bits)
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
# Execute 2x: um para ACCESS, outro para REFRESH

# Database password (32 chars alphanumeric)
openssl rand -base64 32 | tr -d "=+/" | cut -c1-32
```

---

## 10. Gerenciamento de Processos com PM2

### 10.1 Comandos Essenciais

```bash
# Status de todos os processos
pm2 status

# Logs em tempo real
pm2 logs bate-pontos-backend
pm2 logs bate-pontos-backend --lines 100

# Logs de erro apenas
pm2 logs bate-pontos-backend --err

# Reiniciar (zero-downtime em cluster mode)
pm2 reload bate-pontos-backend

# Reiniciar forçado (kill + start)
pm2 restart bate-pontos-backend

# Parar
pm2 stop bate-pontos-backend

# Deletar do PM2
pm2 delete bate-pontos-backend

# Mostrar detalhes do processo
pm2 show bate-pontos-backend

# Monitoramento interativo
pm2 monit
```

### 10.2 Cluster Mode e Zero-Downtime Reload

O `ecosystem.config.js` usa `instances: 'max'` e `exec_mode: 'cluster'`:

- **Workers = CPU cores** (ex: 4 vCPU = 4 workers)
- **`pm2 reload`** = Rolling restart: mata um worker por vez, espera ficar pronto, passa pro próximo
- **`wait_ready: true`** = Worker deve chamar `process.send('ready')` (Express não faz nativamente, mas PM2 usa HTTP health check implícito)
- **Graceful shutdown**: PM2 envia `SIGINT`, app tem `kill_timeout: 5000ms` para fechar conexões

### 10.3 Configurar Logrotate para PM2

```bash
# Instalar módulo logrotate do PM2
pm2 install pm2-logrotate

# Configurar
pm2 set pm2-logrotate:max_size 50M
pm2 set pm2-logrotate:retain 30
pm2 set pm2-logrotate:compress true
pm2 set pm2-logrotate:dateFormat YYYY-MM-DD_HH-mm-ss
pm2 set pm2-logrotate:workerInterval 30
pm2 set pm2-logrotate:rotateInterval '0 0 * * *'  # Diário à meia-noite
```

### 10.4 Auto-start no Boot

```bash
# Gerar script de startup (execute como usuário deploy)
pm2 startup systemd -u deploy --hp /home/deploy

# Copie e execute o comando que o PM2 retornar, ex:
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u deploy --hp /home/deploy

# Salvar processo atual
pm2 save

# Verificar
systemctl status pm2-deploy
```

---

## 11. Health Checks e Monitoramento

### 11.1 Endpoint de Saúde (Backend)

**Rota:** `GET /health`  
**Resposta:**
```json
{
  "status": "ok",
  "timestamp": "2026-07-18T18:30:00.000Z",
  "environment": "production",
  "uptime": 3600.5,
  "memory": {
    "rss": 150000000,
    "heapUsed": 80000000,
    "heapTotal": 120000000
  }
}
```

### 11.2 Health Check no Nginx (Upstream)

Adicione no `upstream` block para health check passivo:

```nginx
upstream batepontos_backend {
    server 127.0.0.1:3001 max_fails=3 fail_timeout=30s;
    keepalive 32;
}
```

### 11.3 Monitoramento Básico com Scripts

**Script de verificação (`/usr/local/bin/health-check-batepontos.sh`):**

```bash
#!/bin/bash
set -e

API_URL="https://seudominio.com.br/health"
SLACK_WEBHOOK=""  # Opcional: webhook para alertas

check_health() {
    local response=$(curl -s -w "\n%{http_code}" --max-time 10 "$API_URL")
    local http_code=$(echo "$response" | tail -n1)
    local body=$(echo "$response" | head -n1)

    if [[ "$http_code" -eq 200 ]] && echo "$body" | grep -q '"status":"ok"'; then
        echo "OK: Backend saudável"
        return 0
    else
        echo "FALHA: HTTP $http_code - $body"
        return 1
    fi
}

if ! check_health; then
    # Alertar (ex: systemd, cron, Slack, email)
    if [[ -n "$SLACK_WEBHOOK" ]]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"🚨 BatePontos Backend DOWN!\"}" \
            "$SLACK_WEBHOOK"
    fi
    # Tentar restart automático (cuidado com loops)
    # pm2 reload
    exit 1
fi
```

**Cron job (a cada 5 min):**

```bash
# crontab -e (como root ou deploy)
*/5 * * * * /usr/local/bin/health-check-batepontos.sh >> /var/log/health-check-batepontos.log 2>&1
```

### 11.4 Métricas Recomendadas (Prometheus/Grafana - Futuro)

| Métrica | Fonte | Alerta Sugerido |
|---------|-------|-----------------|
| `http_requests_total` | Nginx/Backend | Taxa de erro > 5% |
| `http_request_duration_seconds` | Nginx/Backend | p99 > 2s |
| `nodejs_memory_heap_used_bytes` | PM2/Node | > 80% heap limit |
| `pg_stat_database` | PostgreSQL | Conexões > 80% max_connections |
| `disk_usage_percent` | Node Exporter | > 85% |

---

## 12. Deploy no Netlify (Frontend - Preview + Produção)

O projeto já possui `netlify.toml` na raiz e no frontend.

### 12.1 Configuração Atual (`netlify.toml`)

```toml
[build]
  base = "frontend"
  command = "npm run build"
  publish = "frontend/dist"

[[redirects]]
  from = "/login*"
  to = "/index.html"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(), microphone=(), geolocation=()"

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### 12.2 Setup no Netlify Dashboard

1. **Conectar repositório** → GitHub → Selecionar `BatePontosPadrao`
2. **Build settings** (detectados automaticamente do `netlify.toml`):
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`
3. **Environment variables** (Site settings → Environment variables):
   ```
   VITE_API_URL = https://seudominio.com.br/api
   ```
4. **Domain management** → Add custom domain → `batepontos.seudominio.com.br`
5. **HTTPS** → Automático (Let's Encrypt via Netlify)

### 12.3 Deploy Previews (Pull Requests)

- Todo PR abre um **Deploy Preview** único (ex: `deploy-preview-123--batepontos.netlify.app`)
- Variáveis de ambiente de preview podem ser configuradas em "Deploy contexts"
- Útil para revisão visual antes do merge

### 12.4 Configurar Backend URL para Preview

No Netlify, adicione variável de ambiente por contexto:

| Contexto | VITE_API_URL |
|----------|--------------|
| Production | `https://seudominio.com.br/api` |
| Deploy Preview | `https://batepontos-backend-preview.onrender.com/api` (ou similar) |
| Branch Deploy | `https://staging-backend.seudominio.com.br/api` |

---

## 13. Deploy no Render (Backend - Alternativa)

O projeto inclui `render.yaml` para deploy no Render.com.

### 13.1 Configuração (`render.yaml`)

```yaml
services:
  - type: web
    name: bate-pontos-padrao-backend
    env: node
    plan: free
    region: sa-east-1
    buildCommand: npm install && npx prisma generate && npx prisma migrate deploy && npx tsc
    startCommand: node dist/server.js
    envVars:
      - key: DATABASE_URL
        sync: false
      - key: JWT_ACCESS_SECRET
        sync: false
      - key: JWT_REFRESH_SECRET
        sync: false
      - key: CORS_ORIGINS
        sync: false
      - key: NODE_ENV
        value: production
      - key: PORT
        value: "3001"
```

### 13.2 Setup no Render Dashboard

1. **New** → **Blueprint** → Conectar repositório GitHub
2. Render detecta `render.yaml` e cria o serviço
3. **Environment Variables** → Adicionar secrets:
   - `DATABASE_URL` (Neon, Supabase, ou PostgreSQL gerenciado)
   - `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`
   - `CORS_ORIGINS` = `https://seudominio.com.br,https://bate-pontos-padrao.netlify.app`
4. **Deploy** → Automático a cada push na `main`

### 13.3 Banco de Dados no Render (PostgreSQL)

- Render oferece PostgreSQL gerenciado (paid plans)
- Alternativas gratuitas: **Neon.tech**, **Supabase**, **Railway**
- Configure `DATABASE_URL` apontando para o banco externo

### 13.4 Prós/Contras Render vs Ubuntu Self-Hosted

| Aspecto | Render | Ubuntu Self-Hosted |
|---------|--------|-------------------|
| **Custo** | Free tier limitado; pago escala | VPS fixo (ex: $6-20/mês) |
| **Manutenção** | Zero (managed) | Total (você gerencia OS, updates) |
| **Controle** | Limitado | Total (kernel, sysctl, etc.) |
| **Latência BR** | sa-east-1 (São Paulo) | Escolher datacenter BR |
| **Escalabilidade** | Auto-scale (paid) | Manual (PM2 cluster + mais VPS) |
| **Backup DB** | Automático (paid) | Sua responsabilidade |

---

## 14. Procedimentos de Rollback

### 14.1 Rollback do Backend (PM2)

```bash
# Ver histórico de deploys (se usar pm2 deploy ou git tags)
cd /var/www/batepontos
git log --oneline -10

# Fazer checkout da versão anterior
git checkout <commit-hash-ou-tag-anterior>

# Rebuild e reload
cd backend
npm ci && npm run build
pm2 reload bate-pontos-backend

# Ou se usar tags de release:
git tag -l "v*"
git checkout v1.2.3
npm ci && npm run build
pm2 reload bate-pontos-backend
```

### 14.2 Rollback do Frontend (Nginx Static)

```bash
# Manter versões anteriores em diretórios versionados
sudo mkdir -p /var/www/batepontos/frontend/releases/v1.2.3
sudo cp -r dist/* /var/www/batepontos/frontend/releases/v1.2.3/

# Atualizar symlink atômico
sudo ln -sfn /var/www/batepontos/frontend/releases/v1.2.3 /var/www/batepontos/frontend/current

# Nginx root aponta para /var/www/batepontos/frontend/current
# Recarregar nginx
sudo systemctl reload nginx
```

### 14.3 Rollback de Banco de Dados (Prisma Migrate)

> ⚠️ **Prisma Migrate não tem rollback nativo.** Planeje com cuidado.

**Estratégias:**

1. **Migrações reversíveis:** Sempre escreva `down` migration manualmente se precisar reverter
2. **Backup antes de migrar:** `pg_dump` antes de `prisma migrate deploy`
3. **Point-in-time recovery (PITR):** Use PostgreSQL PITR (WAL-G, pgBackRest, ou managed DB com PITR)
4. **Schema-only rollback:** Se apenas schema mudou (sem data loss), crie migration inversa:
   ```bash
   npx prisma migrate diff \
     --from-migrations migrations/ \
     --to-schema-datamodel prisma/schema.prisma \
     --script > rollback.sql
   ```

**Procedimento de emergência (restore de backup):**

```bash
# 1. Parar aplicação
pm2 stop bate-pontos-backend

# 2. Restaurar backup
gunzip -c /backups/bate_pontos_20260718_0200.sql.gz | \
    psql -h localhost -U batepontos_app -d bate_pontos

# 3. Verificar migrações aplicadas
npx prisma migrate status

# 4. Reiniciar
pm2 start bate-pontos-backend
```

---

## 15. Estratégia de Backup

### 15.1 Backup do Banco de Dados (PostgreSQL)

**Script de backup diário (`/usr/local/bin/backup-batepontos-db.sh`):**

```bash
#!/bin/bash
set -euo pipefail

BACKUP_DIR="/backups/postgresql"
RETENTION_DAYS=30
DB_NAME="bate_pontos"
DB_USER="batepontos_app"
DATE=$(date +%Y%m%d_%H%M%S)
FILENAME="${BACKUP_DIR}/bate_pontos_${DATE}.sql.gz"

mkdir -p "$BACKUP_DIR"

# Backup comprimido
pg_dump -h localhost -U "$DB_USER" -d "$DB_NAME" --no-owner --no-privileges | gzip > "$FILENAME"

# Verificar integridade
if ! gzip -t "$FILENAME"; then
    echo "ERRO: Backup corrompido: $FILENAME" >&2
    exit 1
fi

# Limpar backups antigos
find "$BACKUP_DIR" -name "bate_pontos_*.sql.gz" -mtime +$RETENTION_DAYS -delete

# Log
echo "[$(date)] Backup salvo: $FILENAME ($(du -h "$FILENAME" | cut -f1))"

# Opcional: Upload para S3/GCS/Azure Blob
# aws s3 cp "$FILENAME" s3://meu-bucket/backups/postgresql/
```

**Cron (diário às 02:00):**

```bash
# crontab -e (root)
0 2 * * * /usr/local/bin/backup-batepontos-db.sh >> /var/log/backup-batepontos.log 2>&1
```

### 15.2 Backup de Uploads/Arquivos (Se Aplicável)

Se o backend salva arquivos (logos, imports Excel):

```bash
# Diretório de uploads (ajuste conforme config)
UPLOAD_DIR="/var/www/batepontos/backend/uploads"
BACKUP_DIR="/backups/uploads"

rsync -avz --delete "$UPLOAD_DIR/" "$BACKUP_DIR/$(date +%Y%m%d)/"
```

### 15.3 Backup de Configurações

```bash
# Versionar configs críticas no Git (repos privado) ou backup:
# - /etc/nginx/sites-available/batepontos
# - /var/www/batepontos/backend/.env.production (SECRETS NÃO - use gerenciador de secrets)
# - /var/www/batepontos/backend/ecosystem.config.js
# - crontabs
# - PM2 dump: pm2 dump > /backups/pm2-dump-$(date +%Y%m%d).json
```

### 15.4 Teste de Restore (Trimestral)

```bash
# 1. Criar banco de teste
createdb -U postgres bate_pontos_test_restore

# 2. Restaurar backup mais recente
gunzip -c /backups/postgresql/bate_pontos_20260718_020000.sql.gz | \
    psql -U postgres -d bate_pontos_test_restore

# 3. Verificar integridade
psql -U postgres -d bate_pontos_test_restore -c "SELECT count(*) FROM tb_usuarios;"

# 4. Limpar
dropdb -U postgres bate_pontos_test_restore
```

---

## 16. Troubleshooting Comum

### 16.1 Backend não inicia (PM2)

```bash
# Ver logs de erro
pm2 logs bate-pontos-backend --err --lines 100

# Problemas comuns:
# 1. DATABASE_URL incorreta → Verificar .env.production e conectividade PG
# 2. Porta 3001 ocupada → sudo lsof -i :3001
# 3. Prisma Client não gerado → npx prisma generate
# 4. Migrações não aplicadas → npx prisma migrate deploy
# 5. Permissões de arquivo → chown -R deploy:deploy /var/www/batepontos
```

### 16.2 Nginx 502 Bad Gateway

```bash
# Verificar se backend está rodando
pm2 status
curl http://localhost:3001/health

# Verificar logs Nginx
sudo tail -f /var/log/nginx/batepontos_error.log

# Verificar upstream no nginx.conf
# proxy_pass http://batepontos_backend; deve bater com upstream name
```

### 16.3 CORS Errors no Frontend

```bash
# Verificar CORS_ORIGINS no backend .env.production
# Deve incluir EXATAMENTE a origem do frontend (sem trailing slash)
# Ex: https://app.exemplo.com (não https://app.exemplo.com/)

# Testar header
curl -H "Origin: https://app.exemplo.com" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS https://seudominio.com.br/api/auth/login -v
```

### 16.4 SSL/Certbot Problemas

```bash
# Renovar manualmente
sudo certbot renew --force-renewal

# Verificar certificados
sudo certbot certificates

# Testar configuração nginx com SSL
sudo nginx -t

# Verificar expiração
openssl x509 -in /etc/letsencrypt/live/seudominio.com.br/fullchain.pem -text -noout | grep "Not After"
```

### 16.5 PostgreSQL Conexões Exhaustas

```bash
# Ver conexões ativas
sudo -u postgres psql -c "SELECT count(*) FROM pg_stat_activity WHERE datname='bate_pontos';"

# Ver max_connections
sudo -u postgres psql -c "SHOW max_connections;"

# Ajustar no postgresql.conf se necessário
# max_connections = 200
# Depois: sudo systemctl restart postgresql
```

### 16.6 PM2 Memory Leak / High Memory

```bash
# Ver uso de memória por worker
pm2 monit

# Se um worker vazar memória, PM2 reinicia automaticamente (max_memory_restart)
# Ajustar no ecosystem.config.js:
# max_memory_restart: '500M'  # ou '1G' conforme RAM disponível

# Forçar restart limpo
pm2 reload bate-pontos-backend
```

### 16.7 Prisma Migration Falha em Produção

```bash
# Ver status
npx prisma migrate status

# Se migration falhou (ex: constraint violation):
# 1. Corrigir dados manualmente no banco
# 2. Marcar migration como aplicada (se já resolvida):
npx prisma migrate resolve --applied "20260718120000_nome_migration"

# 3. Ou criar migration corretiva:
npx prisma migrate dev --name fix_constraint
```

---

## 17. Checklist de Deploy

### Pré-Deploy
- [ ] Código testado localmente (`npm run build`, `npm run test`)
- [ ] Migrações Prisma revisadas (`npx prisma migrate status`)
- [ ] Variáveis de ambiente de produção preparadas (secrets gerados)
- [ ] Backup do banco de dados realizado
- [ ] Comunicação de janela de manutenção (se aplicável)

### Deploy Backend
- [ ] `git pull` no servidor
- [ ] `npm ci` no backend
- [ ] `npx prisma generate`
- [ ] `npx prisma migrate deploy`
- [ ] `npm run build`
- [ ] `pm2 reload bate-pontos-backend`
- [ ] Verificar `pm2 status` (todos workers online)
- [ ] Testar `curl http://localhost:3001/health`

### Deploy Frontend
- [ ] `npm ci` no frontend
- [ ] Atualizar `.env.production` com `VITE_API_URL` correto
- [ ] `npm run build`
- [ ] `rsync -avz --delete dist/ /var/www/batepontos/frontend/`
- [ ] Verificar `index.html` e assets em `/var/www/batepontos/frontend/`

### Deploy Nginx/SSL
- [ ] Configuração Nginx testada (`nginx -t`)
- [ ] Certificados SSL válidos (`certbot certificates`)
- [ ] `sudo systemctl reload nginx`
- [ ] Testar HTTPS: `curl -I https://seudominio.com.br/health`
- [ ] Testar frontend: `curl -I https://seudominio.com.br/`

### Pós-Deploy
- [ ] Smoke tests: login, listar usuários, registrar ponto, relatórios
- [ ] Verificar logs: `pm2 logs --lines 50` (sem erros)
- [ ] Verificar monitoramento/health checks passando
- [ ] Atualizar documentação de versão (CHANGELOG, tags git)
- [ ] Notificar stakeholders

---

## 📚 Referências e Links Úteis

| Recurso | Link |
|---------|------|
| **NodeSource Node.js 20** | https://github.com/nodesource/distributions |
| **PM2 Documentation** | https://pm2.keymetrics.io/docs/usage/quick-start/ |
| **Nginx Config Best Practices** | https://nginx.org/en/docs/ |
| **Certbot Ubuntu** | https://certbot.eff.org/instructions?ws=nginx&os=ubuntufocal |
| **Prisma Migrate Deploy** | https://www.prisma.io/docs/guides/migrate/deploying-migrations |
| **Netlify Docs** | https://docs.netlify.com/ |
| **Render Blueprint** | https://render.com/docs/blueprint-spec |
| **PostgreSQL Backup** | https://www.postgresql.org/docs/current/backup.html |

---

## 📝 Changelog deste Documento

| Data | Versão | Autor | Alterações |
|------|--------|-------|------------|
| 18/07/2026 | 1.0.0 | OpenClaw Agent | Criação inicial consolidando DEPLOYMENT_UBUNTU.md, DEPLOYMENT_GCP.md, nginx.conf, ecosystem.config.js, deploy.sh, netlify.toml, render.yaml |

---

> **Nota:** Este documento deve ser versionado junto com o código. Atualize a cada mudança significativa na infraestrutura ou processo de deploy.