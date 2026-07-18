# Documentação Técnica - Bate Pontos Padrão

Índice central da documentação técnica do projeto.

---

## 📚 Documentos Disponíveis

| Documento | Status | Descrição |
|---|---|---|
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | ✅ Completo | Arquitetura detalhada: padrões, fluxos, decisões (ADRs), controllers, routes, pages, middlewares, utils |
| [`DATABASE.md`](DATABASE.md) | 📋 Planejado | Schema Prisma completo: modelos, enums, índices, relações, RLS, migrações |
| [`API.md`](API.md) | 📋 Planejado | Endpoints REST: auth, ponto, admin, superadmin, empresa, pedagogico — payloads, códigos de erro, exemplos |
| [`FRONTEND.md`](FRONTEND.md) | 📋 Planejado | Componentes, rotas, contextos (AuthContext state machine), hooks, serviços (api.ts), palette dinâmica, lazy loading |
| [`DEPLOY.md`](DEPLOY.md) | 📋 Planejado | Guia produção: Ubuntu + Nginx + PM2 + SSL (Certbot) + Netlify, variáveis de ambiente, troubleshooting |
| [`DEVELOPMENT.md`](DEVELOPMENT.md) | 📋 Planejado | Padrões de código, git flow (conventional commits), scripts, debugging, TypeScript strict, ESLint |

---

## 🗂️ Documentos Legados (Root)

| Arquivo | Status | Notas |
|---|---|---|
| `../ARCHITECTURE.md` | 🔄 Referência | Aponta para `docs/ARCHITECTURE.md` |
| `../DEPLOYMENT_UBUNTU.md` | 📦 Legado | Será migrado para `docs/DEPLOY.md` |
| `../DEPLOYMENT_GCP.md` | 📦 Legado | Será migrado para `docs/DEPLOY.md` |

---

## 🔗 Links Rápidos

- **Repositório:** https://github.com/SumaqBrDev/BatePontosPadrao
- **Frontend (Netlify):** Configurar após deploy
- **Backend API:** Configurar após deploy
- **Health Check:** `GET /api/health` (retorna `{ status: 'ok', timestamp, env }`)
- **Prisma Studio (local):** `cd backend && npx prisma studio`

---

## 📋 Próximos Passos (Roadmap Docs)

1. **DATABASE.md** — Extrair do `prisma/schema.prisma` com diagramas mermaid
2. **API.md** — Documentar 5 route files + 7 controllers com exemplos curl
3. **FRONTEND.md** — Mapear 15 pages, AuthContext state machine, palette.ts, ProtectedRoute
4. **DEPLOY.md** — Consolidar DEPLOYMENT_UBUNTU.md + DEPLOYMENT_GCP.md + Netlify config
5. **DEVELOPMENT.md** — Padrões, commit conventions, scripts, debugging tips

---

> **Nota:** Esta documentação vive no repositório e é versionada junto com o código.  
> Para stakeholders não técnicos, consulte o [`README.md`](../README.md) na raiz.