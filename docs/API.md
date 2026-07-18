# BatePontosPadrao — API Documentation

**Base URL:** `/api`  
**Version:** 1.0.0  
**Authentication:** JWT Bearer Token (Access + Refresh)  
**Timezone:** America/Sao_Paulo (GMT-3)  
**Date Format:** YYYY-MM-DD  
**Time Format:** HH:mm (24h)

---

## Table of Contents

1. [Authentication](#1-authentication)
2. [Ponto (Time Tracking)](#2-ponto-time-tracking)
3. [Admin (Company Administration)](#3-admin-company-administration)
4. [Empresa (Company Configuration)](#4-empresa-company-configuration)
5. [SuperAdmin (Platform Administration)](#5-superadmin-platform-administration)
6. [Rate Limiting](#6-rate-limiting)
7. [CORS Behavior](#7-cors-behavior)
8. [Pagination & Filtering](#8-pagination--filtering)
9. [Error Codes](#9-error-codes)
10. [Role Matrix](#10-role-matrix)

---

## 1. Authentication

All auth endpoints are under `/api/auth`.  
Access tokens expire in **15 minutes**, refresh tokens in **7 days**.

| Method | Path | Auth | Roles | Description |
|--------|------|------|-------|-------------|
| POST | `/auth/login` | ❌ | — | Login with email & password |
| POST | `/auth/logout` | ✅ | all | Invalidate refresh token |
| POST | `/auth/refresh` | ❌ | — | Obtain new access token via refresh token |
| PATCH | `/auth/password` | ✅ | all | Change own password (requires current password) |
| POST | `/auth/admin/reset-password/:userId` | ✅ | `administrador`, `super_admin` | Admin resets another user's password |

---

### 1.1 POST /api/auth/login

**Request Body:**
```json
{
  "email": "string (email, required)",
  "senha": "string (min 6 chars, required)"
}
```

**Success Response (200):**
```json
{
  "sucesso": true,
  "dados": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "usuario": {
      "id": "uuid",
      "nome": "João Silva",
      "email": "joao@empresa.com",
      "tipo": "colaborador|administrador|super_admin",
      "trocarSenha": true,
      "empresaId": "uuid",
      "empresaSlug": "minha-empresa"
    }
  }
}
```

**Error Responses:**
- `400` — Validation error (invalid email format, password too short)
- `401` — Invalid credentials (email or password incorrect, user inactive)

---

### 1.2 POST /api/auth/logout

**Headers:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "refreshToken": "string (optional)"
}
```

**Success Response (200):**
```json
{
  "sucesso": true,
  "mensagem": "Sessão encerrada com sucesso."
}
```

---

### 1.3 POST /api/auth/refresh

**Request Body:**
```json
{
  "refreshToken": "string (required)"
}
```

**Success Response (200):**
```json
{
  "sucesso": true,
  "dados": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Error Responses:**
- `400` — Refresh token not provided
- `401` — Invalid/expired refresh token, session not found, or user inactive

---

### 1.4 PATCH /api/auth/password

**Headers:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "senhaAtual": "string (required)",
  "novaSenha": "string (min 8 chars, 1 uppercase, 1 number, required)"
}
```

**Success Response (200):**
```json
{
  "sucesso": true,
  "mensagem": "Senha alterada com sucesso."
}
```

**Error Responses:**
- `400` — Validation error
- `401` — Current password incorrect

---

### 1.5 POST /api/auth/admin/reset-password/:userId

**Headers:** `Authorization: Bearer <accessToken>`  
**Roles:** `administrador`, `super_admin`

**Path Params:**
- `userId` (UUID) — Target user ID

**Request Body:**
```json
{
  "novaSenha": "string (min 8 chars, required)"
}
```

**Success Response (200):**
```json
{
  "sucesso": true,
  "mensagem": "Senha redefinida. Usuário deverá trocar no próximo acesso."
}
```

**Error Responses:**
- `400` — Validation error (password too short)
- `403` — Insufficient permissions
- `404` — User not found

---

## 2. Ponto (Time Tracking)

All endpoints under `/api/ponto`. **All require authentication.**

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| POST | `/ponto/marcar` | all | Register next sequential punch |
| POST | `/ponto/adicionar-dia` | `colaborador` | Add missing day (current month only) |
| GET | `/ponto/hoje` | all | Get today's punch record |
| GET | `/ponto/espelho` | all | Get monthly mirror (all punches) |
| GET | `/ponto/exportar` | all | Export own mirror as JSON |
| GET | `/ponto/exportar-excel` | all | Export own mirror as Excel (.xlsx) |
| PATCH | `/ponto/editar/:id` | `colaborador` (own), `administrador`, `super_admin` | Edit punch record with audit trail |

---

### 2.1 POST /api/ponto/marcar

Registers the next sequential punch for today. Sequence: **Entrada → Saída Almoço → Retorno Almoço → Saída** (Saturday: only Entrada → Saída). No punches allowed on Sundays.

**Headers:** `Authorization: Bearer <accessToken>`

**Success Response (201):**
```json
{
  "sucesso": true,
  "mensagem": "Marcação \"hora entrada\" registrada com sucesso.",
  "dados": {
    "tipo": "hora_entrada",
    "horario": "2026-07-18T08:00:00-03:00",
    "registro": { /* RegistroPonto object */ }
  }
}
```

**Error Responses:**
- `400` — Sunday not allowed, all punches already registered
- `401` — Unauthenticated

**Response Fields:**
| Field | Description |
|-------|-------------|
| `tipo` | One of: `hora_entrada`, `saida_almoco`, `retorno_almoco`, `hora_saida` |
| `horario` | ISO 8601 timestamp in America/Sao_Paulo |
| `registro` | Full RegistroPonto object |

---

### 2.2 POST /api/ponto/adicionar-dia

Add a missing day for the **current month only** (collaborator self-service). Cannot add future dates or past months.

**Headers:** `Authorization: Bearer <accessToken>`  
**Role:** `colaborador`

**Request Body:**
```json
{
  "data": "2026-07-15"
}
```

**Success Response (201):**
```json
{
  "sucesso": true,
  "dados": { /* RegistroPonto with status "incompleto" */ }
}
```

**Error Responses:**
- `400` — Invalid date format, Sunday, future date, not current month, record already exists

---

### 2.3 GET /api/ponto/hoje

Returns today's punch record for the authenticated user.

**Headers:** `Authorization: Bearer <accessToken>`

**Success Response (200):**
```json
{
  "sucesso": true,
  "dados": {
    "id": "uuid",
    "usuarioId": "uuid",
    "dataRegistro": "2026-07-18T12:00:00.000Z",
    "horaEntrada": "2026-07-18T08:00:00.000Z",
    "saidaAlmoco": "2026-07-18T12:00:00.000Z",
    "retornoAlmoco": "2026-07-18T13:00:00.000Z",
    "horaSaida": "2026-07-18T17:00:00.000Z",
    "totalTrabalhado": "08:00",
    "status": "verde",
    "editado": false,
    "criadoEm": "...",
    "atualizadoEm": "..."
  }
}
```

Returns `null` if no record exists for today.

---

### 2.4 GET /api/ponto/espelho

Monthly mirror view — all punch records for a given month.

**Headers:** `Authorization: Bearer <accessToken>`

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `mes` | integer (1-12) | current month | Month number |
| `ano` | integer | current year | Year (4 digits) |

**Success Response (200):**
```json
{
  "sucesso": true,
  "dados": [
    { /* RegistroPonto objects */ }
  ]
}
```

---

### 2.5 GET /api/ponto/exportar

Exports monthly mirror as JSON with employee info.

**Headers:** `Authorization: Bearer <accessToken>`

**Query Parameters:** `mes`, `ano` (same as espelho)

**Success Response (200):**
```json
{
  "sucesso": true,
  "dados": {
    "funcionario": "João Silva",
    "periodo": "07/2026",
    "registros": [ /* RegistroPonto[] */ ]
  }
}
```

---

### 2.6 GET /api/ponto/exportar-excel

Downloads Excel file (`.xlsx`) using company template.

**Headers:** `Authorization: Bearer <accessToken>`

**Query Parameters:** `mes`, `ano`

**Response:** Binary Excel file download  
**Headers:** `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`  
**Filename:** `{nome} - {MES}{ANO}.xlsx`

---

### 2.7 PATCH /api/ponto/editar/:id

Edit a punch record. **Requires justification** (min 10 chars). Creates audit trail.

**Headers:** `Authorization: Bearer <accessToken>`  
**Roles:** Owner (`colaborador`), `administrador`, `super_admin`

**Path Params:**
- `id` (UUID) — RegistroPonto ID

**Request Body:**
```json
{
  "horaEntrada": "08:00|null",
  "saidaAlmoco": "12:00|null",
  "retornoAlmoco": "13:00|null",
  "horaSaida": "17:00|null",
  "justificativa": "Ajuste de horário combinado com gestor (min 10 chars)"
}
```

**Validation Rules:**
- Times must be sequential: Entrada < Saída Almoço < Retorno < Saída
- Setting a field to `null` clears that punch
- Cannot violate sequence logic

**Success Response (200):**
```json
{
  "sucesso": true,
  "mensagem": "Registro atualizado e auditoria salva.",
  "dados": { /* Updated RegistroPonto */ }
}
```

**Error Responses:**
- `400` — Validation (time sequence, justification length)
- `403` — Not owner, not admin, or cross-company access
- `404` — Record not found

---

### 2.8 RegistroPonto Schema

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `usuarioId` | UUID | Foreign key to Usuario |
| `dataRegistro` | DateTime (UTC noon) | Date of record |
| `horaEntrada` | DateTime? | Punch in |
| `saidaAlmoco` | DateTime? | Lunch out |
| `retornoAlmoco` | DateTime? | Lunch in |
| `horaSaida` | DateTime? | Punch out |
| `totalTrabalhado` | String? | HH:mm computed |
| `status` | Enum | `verde` \| `amarelo` \| `vermelho` \| `incompleto` |
| `editado` | Boolean | True if edited after creation |
| `criadoEm` | DateTime | |
| `atualizadoEm` | DateTime | |

**Status Logic:**
- `verde` — Complete day (all 4 punches, within limits)
- `amarelo` — Incomplete but not problematic
- `vermelho` — Missing punches or overtime issues
- `incompleto` — Newly added day, no punches yet

---

## 3. Admin (Company Administration)

All endpoints under `/api/admin`. **Require:** `Authorization` + `administrador` role (or `super_admin`).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/relatorio/geral` | Company-wide monthly summary |
| GET | `/admin/relatorio/detalhado` | Detailed report for one user |
| GET | `/admin/relatorio/exportar-excel` | Download Excel report for user |
| POST | `/admin/relatorio/preencher-faltantes` | Auto-fill missing days for past month (admin) |
| GET | `/admin/usuarios` | List all users in company |
| POST | `/admin/usuarios` | Create new user |
| PATCH | `/admin/usuarios/:id` | Update user |
| DELETE | `/admin/usuarios/:id` | Deactivate user (soft delete) |
| GET | `/admin/cursos` | List courses |
| POST | `/admin/cursos` | Create course |
| GET | `/admin/cursos/:id` | Get course with lessons & classes |
| PATCH | `/admin/cursos/:id` | Update course |
| DELETE | `/admin/cursos/:id` | Deactivate course |
| GET | `/admin/turmas` | List classes |
| POST | `/admin/turmas` | Create class |
| GET | `/admin/turmas/:id` | Get class details |
| PATCH | `/admin/turmas/:id` | Update class |
| DELETE | `/admin/turmas/:id` | Deactivate class |
| GET | `/admin/cursos/:cursoId/aulas` | List lessons for course |
| POST | `/admin/cursos/:cursoId/aulas` | Create lesson |
| PATCH | `/admin/aulas/:id` | Update lesson |
| DELETE | `/admin/aulas/:id` | Delete lesson |
| GET | `/admin/cargos` | List roles/positions |
| POST | `/admin/cargos` | Create role |
| PATCH | `/admin/cargos/:id` | Update role |
| DELETE | `/admin/cargos/:id` | Delete role |
| GET | `/admin/professores` | List professors (users with course assignments) |
| POST | `/admin/professores/:funcionarioId/cursos/:cursoId` | Assign professor to course |
| DELETE | `/admin/professores/:funcionarioId/cursos/:cursoId` | Remove professor from course |
| GET | `/admin/funcionarios/:funcionarioId/cargos` | List employee's roles |
| POST | `/admin/funcionarios/:funcionarioId/cargos/:cargoId` | Assign role to employee |
| DELETE | `/admin/funcionarios/:funcionarioId/cargos/:cargoId` | Remove role from employee |

---

### 3.1 GET /api/admin/relatorio/geral

Company-wide monthly attendance summary.

**Query:** `mes` (1-12), `ano` (YYYY) — defaults to current month/year

**Response (200):**
```json
{
  "sucesso": true,
  "dados": [
    {
      "id": "uuid",
      "nome": "João Silva",
      "email": "joao@empresa.com",
      "tipo": "colaborador",
      "totalDias": 20,
      "completos": 18,
      "incompletos": 2,
      "problemas": 0
    }
  ],
  "periodo": "07/2026"
}
```

---

### 3.2 GET /api/admin/relatorio/detalhado

Detailed report for a specific user including edit history.

**Query:** `userId` (required), `mes`, `ano`

**Response (200):**
```json
{
  "sucesso": true,
  "dados": {
    "usuario": { "id": "...", "nomeCompleto": "...", "email": "...", "tipo": "..." },
    "periodo": "07/2026",
    "registros": [
      {
        "/* RegistroPonto */",
        "historicos": [
          { "justificativa": "...", "dataEdicao": "..." }
        ]
      }
    ]
  }
}
```

---

### 3.3 GET /api/admin/relatorio/exportar-excel

Download Excel report for a user.

**Query:** `userId` (required)

**Response:** Binary `.xlsx` file

---

### 3.4 POST /api/admin/relatorio/preencher-faltantes

Auto-create missing day records for a past month (admin only). Creates records with status `incompleto` for employee to fill.

**Body:**
```json
{
  "userId": "uuid",
  "mes": 6,
  "ano": 2026
}
```

**Rules:** Month must be **strictly past** (not current, not future). Excludes Sundays.

**Response (200):**
```json
{
  "sucesso": true,
  "mensagem": "5 dia(s) adicionado(s) com sucesso para o colaborador editar.",
  "adicionados": 5
}
```

---

### 3.5 GET /api/admin/usuarios

List all active users in company (super_admin sees all companies).

**Response (200):**
```json
{
  "sucesso": true,
  "dados": [
    {
      "id": "uuid",
      "nomeCompleto": "João Silva",
      "cpf": "12345678901",
      "email": "joao@empresa.com",
      "tipo": "colaborador",
      "ativo": true,
      "trocarSenha": true,
      "criadoEm": "2026-01-15T10:00:00.000Z"
    }
  ]
}
```

---

### 3.6 POST /api/admin/usuarios

Create new user in current company.

**Body:**
```json
{
  "nomeCompleto": "João Silva",
  "cpf": "12345678901",
  "email": "joao@empresa.com",
  "tipo": "colaborador", // or "administrador"
  "senhaInicial": "Senha@123"
}
```

**Response (201):**
```json
{
  "sucesso": true,
  "dados": {
    "id": "uuid",
    "nomeCompleto": "João Silva",
    "email": "joao@empresa.com",
    "tipo": "colaborador",
    "criadoEm": "..."
  }
}
```

User created with `trocarSenha: true` (must change on first login).

---

### 3.7 PATCH /api/admin/usuarios/:id

Update user fields.

**Body (all optional):**
```json
{
  "nomeCompleto": "string (min 3)",
  "email": "string (email)",
  "tipo": "colaborador|administrador",
  "ativo": "boolean"
}
```

---

### 3.8 DELETE /api/admin/usuarios/:id

Soft delete (sets `deletedAt`, `ativo: false`).

---

### 3.9 Courses, Classes, Lessons, Roles — CRUD Patterns

All follow standard REST patterns. Key schemas:

**Curso:**
```json
{ "nome": "string (min 2)", "descricao": "string?" }
```

**Turma:**
```json
{
  "nome": "string (min 2)",
  "cursoId": "integer",
  "professorId": "uuid",
  "diaSemana": "integer (0-6, 0=Dom)",
  "horarioInicio": "HH:mm",
  "horarioFim": "HH:mm?"
}
```

**Aula (scoped to curso):**
```json
{ "numero": "int+", "titulo": "string (min 2)", "descricao": "string?" }
```

**Cargo:**
```json
{ "nome": "string (min 2)", "descricao": "string?" }
```

---

### 3.10 Professor Assignment

**POST** `/admin/professores/:funcionarioId/cursos/:cursoId` — Assign  
**DELETE** `/admin/professores/:funcionarioId/cursos/:cursoId` — Remove

---

### 3.11 Employee Role Assignment

**GET** `/admin/funcionarios/:funcionarioId/cargos` — List  
**POST** `/admin/funcionarios/:funcionarioId/cargos/:cargoId` — Assign  
**DELETE** `/admin/funcionarios/:funcionarioId/cargos/:cargoId` — Remove

---

## 4. Empresa (Company Configuration)

Mixed public/admin routes under `/api`.

| Method | Path | Auth | Roles | Description |
|--------|------|------|-------|-------------|
| GET | `/empresa/config` | ❌/✅ | — | Public branding config |
| GET | `/admin/empresa` | ✅ | `administrador`, `super_admin` | Full company data + config |
| PATCH | `/admin/empresa` | ✅ | `administrador`, `super_admin` | Update company & config |

---

### 4.1 GET /api/empresa/config

Public endpoint for frontend branding. Resolves company via:
1. Authenticated user's `empresaId`
2. Query param `?slug=empresa-slug`
3. First active company (fallback)

**Response (200):**
```json
{
  "sucesso": true,
  "dados": {
    "nome": "Minha Empresa",
    "slug": "minha-empresa",
    "logoUrl": "https://...",
    "corPrimaria": "#1a73e8"
  }
}
```

---

### 4.2 GET /api/admin/empresa

Full company data including operational config.

**Headers:** `Authorization: Bearer <accessToken>`  
**Roles:** `administrador`, `super_admin`

**Response (200):**
```json
{
  "sucesso": true,
  "dados": {
    "id": "uuid",
    "nome": "Minha Empresa",
    "slug": "minha-empresa",
    "logoUrl": "https://...",
    "corPrimaria": "#1a73e8",
    "ativo": true,
    "cargaHorariaDiaria": 480,     // minutes (8h default)
    "tempoAlmocoMaximo": 60,       // minutes
    "fusoHorario": "America/Sao_Paulo"
  }
}
```

---

### 4.3 PATCH /api/admin/empresa

Update company branding and operational settings.

**Headers:** `Authorization: Bearer <accessToken>`  
**Roles:** `administrador` (limited), `super_admin` (full)

**Body (Admin):**
```json
{
  "logoUrl": "string (max 5MB base64/url)?",
  "corPrimaria": "#RRGGBB?",
  "cargaHorariaDiaria": "integer (minutes, min 1)?",
  "tempoAlmocoMaximo": "integer (minutes, min 0)?"
}
```

**Body (SuperAdmin — additional):**
```json
{
  "nome": "string (min 2)?"
}
```

**Response (200):** Same as GET /admin/empresa

**Error:** `403` if admin tries to change `nome`.

---

## 5. SuperAdmin (Platform Administration)

All endpoints under `/api/super`. **Require:** `Authorization` + `super_admin` role.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/super/empresas` | List all companies |
| POST | `/super/empresas` | Create company + admin |
| GET | `/super/empresas/:id` | Get company with admins & config |
| PATCH | `/super/empresas/:id` | Update company |
| DELETE | `/super/empresas/:id` | Soft delete (deactivate) |
| DELETE | `/super/empresas/:id/permanente` | Hard delete (cascade) |
| GET | `/super/empresas/:id/admins` | List company admins |
| POST | `/super/empresas/:id/admins` | Create admin for company |
| PATCH | `/super/empresas/:id/admins/:userId` | Update admin |
| DELETE | `/super/empresas/:id/admins/:userId` | Deactivate admin (soft) |

---

### 5.1 GET /api/super/empresas

**Query:** `ativo=true|false` (optional)

**Response (200):**
```json
{
  "sucesso": true,
  "dados": [
    {
      "id": "uuid",
      "nome": "Empresa A",
      "slug": "empresa-a",
      "logoUrl": "...",
      "corPrimaria": "#1a73e8",
      "ativo": true,
      "criadoEm": "...",
      "totalUsuarios": 42,
      "totalAdmins": 3
    }
  ]
}
```

---

### 5.2 POST /api/super/empresas

Create company + initial admin user + default config in transaction.

**Body:**
```json
{
  "nome": "Nova Empresa",
  "slug": "nova-empresa",
  "logoUrl": "https://...?",
  "corPrimaria": "#1a73e8?",
  "cargaHorariaDiaria": 480?,
  "tempoAlmocoMaximo": 60?,
  "admin": {
    "nome": "Admin Name",
    "email": "admin@empresa.com",
    "cpf": "12345678901",
    "senha": "Senha@123"
  }
}
```

**Validations:** Unique slug, unique admin email (global).

**Response (201):**
```json
{
  "sucesso": true,
  "dados": {
    "id": "uuid",
    "nome": "Nova Empresa",
    "slug": "nova-empresa",
    "logoUrl": "...",
    "corPrimaria": "#1a73e8",
    "ativo": true,
    "admin": {
      "id": "uuid",
      "nome": "Admin Name",
      "email": "admin@empresa.com"
    }
  }
}
```

---

### 5.3 GET /api/super/empresas/:id

Company details with config and admin list.

**Response (200):**
```json
{
  "sucesso": true,
  "dados": {
    "id": "uuid",
    "nome": "...",
    "slug": "...",
    "logoUrl": "...",
    "corPrimaria": "...",
    "ativo": true,
    "criadoEm": "...",
    "configuracoes": {
      "cargaHorariaDiaria": 480,
      "tempoAlmocoMaximo": 60,
      "fusoHorario": "America/Sao_Paulo"
    },
    "admins": [
      { "id": "...", "nome": "...", "email": "...", "ativo": true, "criadoEm": "..." }
    ]
  }
}
```

---

### 5.4 PATCH /api/super/empresas/:id

Update company core fields.

**Body:**
```json
{
  "nome": "string (min 2)?",
  "slug": "string (regex ^[a-z0-9-]+$)?",
  "ativo": "boolean?"
}
```

**Validation:** Unique slug.

---

### 5.5 DELETE /api/super/empresas/:id

Soft delete: sets `ativo: false`.

---

### 5.6 DELETE /api/super/empresas/:id/permanente

**⚠️ Destructive.** Hard deletes company and ALL related data (users, config, courses, classes, lessons, roles, professor assignments, employee roles, punch records, sessions, edit history) via cascading deletes.

---

### 5.7 GET /api/super/empresas/:id/admins

List administrators of a company.

---

### 5.8 POST /api/super/empresas/:id/admins

Create new admin for company.

**Body:**
```json
{
  "nome": "string (min 3)",
  "email": "string (email, unique global)",
  "cpf": "string (11 digits)",
  "senha": "string (min 8)"
}
```

**Response (201):** Admin user object (without password).

---

### 5.9 PATCH /api/super/empresas/:id/admins/:userId

Update admin.

**Body:**
```json
{
  "nome": "string (min 3)?",
  "email": "string (email)?",
  "ativo": "boolean?"
}
```

---

### 5.10 DELETE /api/super/empresas/:id/admins/:userId

Soft delete admin (sets `deletedAt`, `ativo: false`).

---

## 6. Rate Limiting

| Endpoint | Window | Max Requests | Key |
|----------|--------|--------------|-----|
| Global `/api/*` | 15 min | 200 | Real IP (Cloudflare `cf-connecting-ip` → `x-forwarded-for` → `req.ip`) |
| `/api/auth/login` | 15 min | 10 | Real IP |

**Headers Returned (standard):**
- `RateLimit-Limit`
- `RateLimit-Remaining`
- `RateLimit-Reset`

**Error Response (429):**
```json
{
  "sucesso": false,
  "codigo": "RATE_LIMIT",
  "mensagem": "Muitas requisições. Tente novamente em 15 minutos."
}
```
Login-specific:
```json
{
  "sucesso": false,
  "codigo": "RATE_LIMIT",
  "mensagem": "Muitas tentativas de login. Aguarde 15 minutos."
}
```

---

## 7. CORS Behavior

**Configuration (server.ts):**
```typescript
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',');
const allowedOriginPatterns = [
  /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/,
  /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/
];
```

**Rules:**
1. Requests with **no Origin header** (curl, server-to-server) → **Allowed**
2. Origin in `allowedOrigins` list → **Allowed**
3. Origin matches regex patterns (Cloudflare Tunnel subdomains) → **Allowed**
4. Otherwise → **Rejected** with error: `Origem ${origin} não permitida pelo CORS.`

**Credentials:** `true` (cookies/auth headers allowed)

**Preflight:** Handled automatically by `cors` middleware.

---

## 8. Pagination & Filtering Patterns

### List Endpoints Supporting Pagination
Currently **no formal pagination** is implemented on list endpoints. They return full arrays. Future enhancement should add:
- `page` (default 1)
- `limit` (default 20, max 100)
- `sortBy`, `sortOrder`

### Filtering Patterns Used
| Endpoint | Filters |
|----------|---------|
| `/admin/relatorio/geral` | `mes`, `ano` |
| `/admin/relatorio/detalhado` | `userId`, `mes`, `ano` |
| `/ponto/espelho`, `/ponto/exportar*` | `mes`, `ano` |
| `/super/empresas` | `ativo` (boolean) |

### Date Handling
- All date boundaries use **noon UTC** (`T12:00:00Z`) to avoid timezone off-by-one errors
- Month range: 1st day 12:00 UTC → last day 12:00 UTC
- Timezone for display: **America/Sao_Paulo**

---

## 9. Error Codes

| Code | HTTP | Meaning |
|------|------|---------|
| `VALIDATION_ERROR` | 400 | Zod schema validation failed |
| `UNAUTHORIZED` | 401 | Invalid/expired token, invalid credentials |
| `FORBIDDEN` | 403 | Role mismatch, cross-company access attempt |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Unique constraint (slug, email, CPF) |
| `RATE_LIMIT` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unhandled exception |

**Standard Error Response:**
```json
{
  "sucesso": false,
  "codigo": "ERROR_CODE",
  "mensagem": "Human-readable message in Portuguese (Brazil)"
}
```

**Validation Error Details:**
```json
{
  "sucesso": false,
  "codigo": "VALIDATION_ERROR",
  "mensagem": "Dados de entrada inválidos.",
  "erros": [
    { "path": ["email"], "message": "E-mail inválido." },
    { "path": ["senha"], "message": "Senha deve ter ao menos 8 caracteres." }
  ]
}
```

---

## 10. Role Matrix

| Endpoint Group | `colaborador` | `administrador` | `super_admin` |
|----------------|:-------------:|:---------------:|:-------------:|
| `/api/auth/*` | ✅ login/logout/refresh/password | ✅ + reset-password | ✅ + reset-password |
| `/api/ponto/marcar` | ✅ | ✅ | ✅ |
| `/api/ponto/adicionar-dia` | ✅ | ❌ | ❌ |
| `/api/ponto/hoje` | ✅ | ✅ | ✅ |
| `/api/ponto/espelho` | ✅ | ✅ | ✅ |
| `/api/ponto/exportar*` | ✅ own | ✅ any (via admin) | ✅ any |
| `/api/ponto/editar/:id` | ✅ own | ✅ any (same company) | ✅ any |
| `/api/admin/*` | ❌ | ✅ (scoped to company) | ✅ (all companies) |
| `/api/empresa/config` | ✅ (public) | ✅ | ✅ |
| `/api/admin/empresa` | ❌ | ✅ | ✅ |
| `/api/super/*` | ❌ | ❌ | ✅ |

### Company Scoping Rules
- `administrador`: All `/api/admin/*` and `/api/admin/empresa` operations scoped to `req.usuario.empresaId`
- `super_admin`: No company scoping; can access any company via `/api/super/*`
- `super_admin` **cannot** use `/api/admin/*` (no `empresaId` in token) — must use `/api/super/empresas/:id/...`

---

## 11. Authentication Headers

**Access Token:** `Authorization: Bearer <accessToken>`  
**Refresh Token:** Sent in body for `/auth/refresh` and `/auth/logout`

**Token Payload (JWT):**
```json
{
  "sub": "user-uuid",
  "tipo": "colaborador|administrador|super_admin",
  "nome": "Full Name",
  "empresaId": "uuid|null",
  "empresaSlug": "slug|null",
  "iat": 1234567890,
  "exp": 1234567890
}
```

---

## 12. Environment Variables (Reference)

| Variable | Description | Default |
|----------|-------------|---------|
| `JWT_ACCESS_SECRET` | Access token signing secret | required |
| `JWT_ACCESS_EXPIRY` | Access token TTL | `15m` |
| `JWT_REFRESH_SECRET` | Refresh token signing secret | required |
| `JWT_REFRESH_EXPIRY` | Refresh token TTL | `7d` |
| `CORS_ORIGINS` | Comma-separated allowed origins | `http://localhost:5173` |
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment | `development` |

---

*Document generated from source code — BatePontosPadrao v1.0.0*