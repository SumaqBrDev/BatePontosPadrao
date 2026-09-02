# Guia de Despliegue en Google Cloud Platform (GCP) - Recursos Reales

Este documento detalla el despliegue utilizando los recursos ya configurados en la cuenta de Jumper.

## 1. Información del Proyecto

- **Project ID**: `sacred-pipe-487619-f1` (estimado por el connection name)
- **Región**: `southamerica-east1` (São Paulo)
- **Instancia Cloud SQL**: `jumper-pomerode-aplicaciones`
- **Secret Manager**: `JP_BATEPONTO_SECRETS`

## 2. Despliegue del Backend (API)

Ubícate en la carpeta `backend/` y ejecuta el comando para desplegar:

```bash
cd backend
gcloud run deploy bate-ponto-api \
  --source . \
  --region southamerica-east1 \
  --set-secrets="/app/.env=JP_BATEPONTO_SECRETS:latest" \
  --add-cloudsql-instances sacred-pipe-487619-f1:southamerica-east1:jumper-pomerode-aplicaciones \
  --allow-unauthenticated
```

**Importante**: El secreto `JP_BATEPONTO_SECRETS` debe contener el archivo `.env` completo con la variable `DATABASE_URL` orientada a socket:
`DATABASE_URL="postgresql://jumper_user:P4ssw0rd1_@localhost/jumper_bate_pontos?host=/cloudsql/sacred-pipe-487619-f1:southamerica-east1:jumper-pomerode-aplicaciones"`

## 3. Despliegue del Frontend (Web)

1. **Obtener URL del API**: Una vez desplegado el paso anterior, copia la URL (ej: `https://bate-ponto-api-xyz.a.run.app`).
2. **Actualizar API URL**: En `frontend/.env.production`, asegúrate de tener:
   `VITE_API_URL=https://bate-ponto-api-xyz.a.run.app/api`
3. **Desplegar**: Desde la carpeta `frontend/`, ejecuta:

```bash
cd ../frontend
gcloud run deploy bate-ponto-web \
  --source . \
  --region southamerica-east1 \
  --allow-unauthenticated
```

*Nota: El Dockerfile del frontend se encargará de inyectar la URL de la API durante la compilación.*

## 4. Verificación

- **Backend**: Acceder a `[URL_API]/health`.
- **Base de Datos**: Verificar que las migraciones de Prisma se apliquen correctamente (puedes correr `npx prisma migrate deploy` localmente apuntando al proxy o dejar que el sistema inicie).
- **Frontend**: Acceder a la URL de `bate-ponto-web` y probar el login.
# ⚠️ ARCHIVED — This document describes an abandoned deployment path. The current deployment is Netlify (frontend) + Render (backend); see `netlify.toml` and `render.yaml` in the repository root.

