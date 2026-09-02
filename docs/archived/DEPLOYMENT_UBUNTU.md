# Guia de Despliegue en Ubuntu - Bate Pontos Jumper

Este documento detalla los pasos para realizar el despliegue de la aplicación en un servidor Ubuntu, ofreciendo dos métodos: **Docker Compose (Recomendado)** y **Manual (PM2 + Nginx)**.

## 1. Preparación del Servidor

Actualiza el sistema e instala las dependencias básicas:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx docker.io docker-compose
```

## 2. Configuración de Git y Acceso

1. **Clonar el repositorio:**
   ```bash
   sudo mkdir -p /var/www/jumper_bate_pontos
   sudo chown -R $USER:$USER /var/www/jumper_bate_pontos
   git clone git@github.com:SumaqBrDev/jumper_bate_pontos.git /var/www/jumper_bate_pontos
   cd /var/www/jumper_bate_pontos
   ```

## 3. Método 1: Docker Compose (Recomendado) 🐳

Este método es el más sencillo y robusto, ya que aisla todas las dependencias en contenedores.

1. **Configurar Variables de Ambiente:**
   Crea los archivos `.env` necesarios (puedes basarte en los `.env.example`).
   
2. **Iniciar la aplicación:**
   ```bash
   docker-compose up -d --build
   ```
   *Esto levantará la base de datos (PostgreSQL), el backend y el frontend automáticamente.*

## 4. Método 2: Manual (PM2 + Nginx) ⚙️

Si prefieres no usar Docker, sigue estos pasos:

### 4.1 Instalación de Node.js y PM2
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### 4.2 Base de Datos (PostgreSQL)
Instala PostgreSQL localmente si no usas uno externo:
```bash
sudo apt install -y postgresql postgresql-contrib
```

### 4.3 Build del Proyecto
```bash
# Backend
cd backend && npm install && npx prisma generate && npx prisma migrate deploy && npm run build && cd ..

# Frontend
cd frontend && npm install && npm run build && cd ..
```

### 4.4 Configuración de Nginx y PM2
Usa el script de automatización incluido:
```bash
chmod +x deploy/deploy.sh
sudo ./deploy/deploy.sh
```
*(Elige la opción 1 cuando te pregunte el método).*

## 5. Seguridad y SSL (Certbot) 🔒

Es fundamental habilitar HTTPS para la seguridad de los datos:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d puntos.jumperescola.com.br
```

## 6. Mantenimiento Útil

- **Logs de Docker:** `docker-compose logs -f`
- **Logs de PM2:** `pm2 logs`
- **Estado de Nginx:** `sudo systemctl status nginx`
# ⚠️ ARCHIVED — This document describes an abandoned deployment path. The current deployment is Netlify (frontend) + Render (backend); see `netlify.toml` and `render.yaml` in the repository root.

