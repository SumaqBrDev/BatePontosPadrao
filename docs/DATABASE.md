# DATABASE.md — BatePontosPadrao Database Documentation

> **Source of Truth:** `backend/prisma/schema.prisma`  
> **Database:** PostgreSQL (via Prisma ORM)  
> **Last Updated:** 2025-07-18  
> **Schema Version:** Current as of schema.prisma

---

## 1. Overview Diagram (Mermaid ERD)

```mermaid
erDiagram
    %% CORE MULTI-TENANCY ROOT
    EMPRESA ||--o{ CONFIGURACAO_EMPRESA : "has one"
    EMPRESA ||--o{ USUARIO : "has many"
    EMPRESA ||--o{ CARGO : "has many"
    EMPRESA ||--o{ CURSO : "has many"
    EMPRESA ||--o{ TURMA : "has many"
    EMPRESA ||--o{ AULA : "has many"
    EMPRESA ||--o{ FUNCIONARIO_CARGO : "has many"
    EMPRESA ||--o{ PROFESSOR_CURSO : "has many"
    EMPRESA ||--o{ TURMA_AULA : "has many"
    EMPRESA ||--o{ REGISTRO_PONTO : "has many (via usuario)"
    EMPRESA ||--o{ HISTORICO_EDICAO : "has many (via ponto/usuario)"
    EMPRESA ||--o{ SESSAO : "has many (via usuario)"

    %% USER SYSTEM
    USUARIO ||--o{ REGISTRO_PONTO : "has many"
    USUARIO ||--o{ HISTORICO_EDICAO : "edits (editor)"
    USUARIO ||--o{ SESSAO : "has many"
    USUARIO ||--o{ FUNCIONARIO_CARGO : "has many"
    USUARIO ||--o{ PROFESSOR_CURSO : "has many"
    USUARIO ||--o{ TURMA : "professor (turmas)"
    USUARIO ||--o{ HISTORICO_EDICAO : "edited (ponto)"

    %% TIME TRACKING
    REGISTRO_PONTO ||--o{ HISTORICO_EDICAO : "has many"

    %% ACADEMIC STRUCTURE
    CURSO ||--o{ AULA : "has many"
    CURSO ||--o{ TURMA : "has many"
    CURSO ||--o{ PROFESSOR_CURSO : "has many"
    TURMA ||--o{ TURMA_AULA : "has many"
    AULA ||--o{ TURMA_AULA : "has many"
    TURMA_AULA }|--|| EMPRESA : "belongs to"

    %% HR STRUCTURE
    CARGO ||--o{ FUNCIONARIO_CARGO : "has many"
    FUNCIONARIO_CARGO }|--|| EMPRESA : "belongs to"
    FUNCIONARIO_CARGO }|--|| USUARIO : "funcionario"
    FUNCIONARIO_CARGO }|--|| CARGO : "cargo"

    PROFESSOR_CURSO }|--|| EMPRESA : "belongs to"
    PROFESSOR_CURSO }|--|| USUARIO : "funcionario"
    PROFESSOR_CURSO }|--|| CURSO : "curso"

    TURMA }|--|| CURSO : "curso"
    TURMA }|--|| USUARIO : "professor"
    TURMA }|--|| EMPRESA : "empresa"

    %% ENUMS
    USUARIO }|--|| TIPO_USUARIO : "tipo"
    REGISTRO_PONTO }|--|| STATUS_PONTO : "status"

    %% TABLES
    EMPRESA {
        uuid id PK
        string nome
        varchar(100) slug UK
        boolean ativo
        string logo_url
        string cor_primaria
        timestamptz criado_em
        timestamptz atualizado_em
    }

    CONFIGURACAO_EMPRESA {
        int id PK
        uuid empresa_id UK FK
        int carga_horaria_diaria
        int tempo_almoco_maximo
        string fuso_horario
        timestamptz criado_em
        timestamptz atualizado_em
    }

    USUARIO {
        uuid id PK
        uuid empresa_id FK
        string nome_completo
        varchar(11) cpf UK
        string email UK
        string senha_hash
        tipo_usuario tipo
        boolean ativo
        boolean trocar_senha
        timestamptz criado_em
        timestamptz atualizado_em
        timestamptz deleted_at
        string telefone
        boolean inabilitado
    }

    REGISTRO_PONTO {
        uuid id PK
        uuid usuario_id FK
        date data_registro
        string total_trabalhado
        string tempo_almoco
        status_ponto status
        boolean editado
        timetz hora_entrada
        timetz saida_almoco
        timetz retorno_almoco
        timetz hora_saida
        boolean faltou
        boolean feriado
    }

    HISTORICO_EDICAO {
        uuid id PK
        uuid ponto_id FK
        uuid editor_id FK
        json snapshot_anterior
        json snapshot_novo
        string justificativa
        timestamptz data_edicao
    }

    SESSAO {
        uuid id PK
        uuid usuario_id FK
        string token UK
        string token_type
        string ip_address
        string user_agent
        boolean is_active
        timestamptz criado_em
        timestamptz expira_em
    }

    CURSO {
        int id PK
        uuid empresa_id FK
        string nome
        string descricao
        boolean ativo
        timestamptz criado_em
        timestamptz atualizado_em
    }

    TURMA {
        int id PK
        uuid empresa_id FK
        string nome
        int curso_id FK
        uuid professor_id FK
        int dia_semana
        string horario_inicio
        string horario_fim
        boolean ativo
        timestamptz criado_em
        timestamptz atualizado_em
        timestamptz data_remocao
    }

    AULA {
        int id PK
        uuid empresa_id FK
        int curso_id FK
        int numero
        string titulo
        string descricao
    }

    CARGO {
        int id PK
        uuid empresa_id FK
        string nome
        string descricao
        boolean is_protegido
        timestamptz criado_em
        timestamptz atualizado_em
    }

    FUNCIONARIO_CARGO {
        int id PK
        uuid empresa_id FK
        uuid funcionario_id FK
        int cargo_id FK
        boolean ativo
        timestamptz data_atribuicao
        timestamptz data_remocao
        uuid atribuido_por
        uuid removido_por
    }

    PROFESSOR_CURSO {
        int id PK
        uuid empresa_id FK
        uuid funcionario_id FK
        int curso_id FK
        boolean ativo
        timestamptz criado_em
    }

    TURMA_AULA {
        int id PK
        uuid empresa_id FK
        int turma_id FK
        int aula_id FK
        timestamptz data_realizacao
        uuid marcada_por
        uuid desmarcada_por
        timestamptz updated_at
        boolean concluida
    }

    TIPO_USUARIO {
        super_admin
        administrador
        colaborador
    }

    STATUS_PONTO {
        verde
        amarelo
        vermelho
        incompleto
    }
```

---

## 2. All Models with Fields, Types, Relations, Indexes

### 2.1 `tb_empresas` — `Empresa`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `String` | `@id @default(uuid()) @db.Uuid` | `id` | PK, UUID v4 |
| `nome` | `String` | — | `nome` | Company name |
| `slug` | `String` | `@unique @db.VarChar(100)` | `slug` | URL-friendly unique identifier |
| `ativo` | `Boolean` | `@default(true)` | `ativo` | Soft delete flag (company active) |
| `logoUrl` | `String?` | — | `logo_url` | Logo URL |
| `corPrimaria` | `String?` | — | `cor_primaria` | Primary brand color (hex) |
| `criadoEm` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `criado_em` | Created timestamp (UTC) |
| `atualizadoEm` | `DateTime` | `@updatedAt @db.Timestamptz(6)` | `atualizado_em` | Updated timestamp (UTC) |

**Relations:**
- `aulas: Aula[]`
- `cargos: Cargo[]`
- `configuracoes: ConfiguracaoEmpresa?` (one-to-one)
- `cursos: Curso[]`
- `funcionarios: FuncionarioCargo[]`
- `professorCursos: ProfessorCurso[]`
- `turmaAulas: TurmaAula[]`
- `turmas: Turma[]`
- `usuarios: Usuario[]`

**Indexes:**
- `@@index([slug])`
- `@@map("tb_empresas")`

---

### 2.2 `tb_configuracoes_empresa` — `ConfiguracaoEmpresa`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `Int` | `@id @default(autoincrement())` | `id` | Auto-increment PK |
| `empresaId` | `String` | `@unique @db.Uuid` | `empresa_id` | FK → Empresa (one-to-one) |
| `cargaHorariaDiaria` | `Int` | `@default(480)` | `carga_horaria_diaria` | Daily work minutes (default 8h = 480min) |
| `tempoAlmocoMaximo` | `Int` | `@default(60)` | `tempo_almoco_maximo` | Max lunch minutes (default 60) |
| `fusoHorario` | `String` | `@default("America/Sao_Paulo")` | `fuso_horario` | IANA timezone |
| `criadoEm` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `criado_em` | Created timestamp |
| `atualizadoEm` | `DateTime` | `@updatedAt @db.Timestamptz(6)` | `atualizado_em` | Updated timestamp |

**Relations:**
- `empresa: Empresa` (one-to-one, `onDelete: Cascade`)

**Indexes:**
- `@@map("tb_configuracoes_empresa")`

---

### 2.3 `tb_usuarios` — `Usuario`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `String` | `@id @default(uuid()) @db.Uuid` | `id` | PK, UUID v4 |
| `empresaId` | `String?` | `@db.Uuid` | `empresa_id` | FK → Empresa (nullable for super_admin) |
| `nomeCompleto` | `String` | — | `nome_completo` | Full name |
| `cpf` | `String` | `@unique @db.VarChar(11)` | `cpf` | Brazilian CPF (11 digits) |
| `email` | `String` | `@unique` | `email` | Email (unique) |
| `senhaHash` | `String` | — | `senha_hash` | bcrypt/argon2 hash |
| `tipo` | `TipoUsuario` | `@default(colaborador)` | `tipo` | Role enum |
| `ativo` | `Boolean` | `@default(true)` | `ativo` | Soft delete / active flag |
| `trocarSenha` | `Boolean` | `@default(false)` | `trocar_senha` | Force password change on next login |
| `criadoEm` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `criado_em` | Created timestamp |
| `atualizadoEm` | `DateTime` | `@updatedAt @db.Timestamptz(6)` | `atualizado_em` | Updated timestamp |
| `deletedAt` | `DateTime?` | `@db.Timestamptz(6)` | `deleted_at` | **Soft delete timestamp** |
| `telefone` | `String?` | — | `telefone` | Phone number |
| `inhabilitado` | `Boolean` | `@default(false)` | `inhabilitado` | Disabled flag (distinct from soft delete) |

**Relations:**
- `cargos: FuncionarioCargo[]` — User's assigned roles
- `edicoesFeitas: HistoricoEdicao[]` — Edits made BY this user (as editor)
- `professorCursos: ProfessorCurso[]` — Courses this user teaches
- `registros: RegistroPonto[]` — Time records BY this user
- `sessoes: Sessao[]` — Active sessions
- `turmas: Turma[]` — Classes where user is professor
- `empresa: Empresa?` — Company (nullable for super_admin)

**Indexes:**
- `@@index([empresaId])`
- `@@index([empresaId, tipo])`
- `@@map("tb_usuarios")`

---

### 2.4 `tb_registros_ponto` — `RegistroPonto`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `String` | `@id @default(uuid()) @db.Uuid` | `id` | PK, UUID |
| `usuarioId` | `String` | `@db.Uuid` | `usuario_id` | FK → Usuario |
| `dataRegistro` | `DateTime` | `@db.Date` | `data_registro` | Date only (no time) |
| `totalTrabalhado` | `String?` | — | `total_trabalhado` | Computed total worked (HH:MM) |
| `tempoAlmoco` | `String?` | — | `tempo_almoco` | Lunch duration (HH:MM) |
| `status` | `StatusPonto` | `@default(incompleto)` | `status` | Status enum |
| `editado` | `Boolean` | `@default(false)` | `editado` | Was manually edited? |
| `horaEntrada` | `DateTime?` | `@db.Timetz(6)` | `hora_entrada` | Time only with TZ |
| `saidaAlmoco` | `DateTime?` | `@db.Timetz(6)` | `saida_almoco` | Lunch exit time |
| `retornoAlmoco` | `DateTime?` | `@db.Timetz(6)` | `retorno_almoco` | Lunch return time |
| `horaSaida` | `DateTime?` | `@db.Timetz(6)` | `hora_saida` | Exit time |
| `faltou` | `Boolean` | `@default(false)` | `faltou` | Absent flag |
| `feriado` | `Boolean` | `@default(false)` | `feriado` | Holiday flag |

**Relations:**
- `historicos: HistoricoEdicao[]` — Edit history for this record
- `usuario: Usuario` — Owner of this record

**Indexes:**
- `@@unique([usuarioId, dataRegistro], map: "unq_usuario_data")` — One record per user per day
- `@@index([usuarioId, dataRegistro])`
- `@@map("tb_registros_ponto")`

---

### 2.5 `tb_historico_edicoes` — `HistoricoEdicao`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `String` | `@id @default(uuid()) @db.Uuid` | `id` | PK, UUID |
| `pontoId` | `String` | `@db.Uuid` | `ponto_id` | FK → RegistroPonto |
| `editorId` | `String` | `@db.Uuid` | `editor_id` | FK → Usuario (editor) |
| `snapshotAnterior` | `Json?` | — | `snapshot_anterior` | Full record snapshot before edit |
| `snapshotNovo` | `Json?` | — | `snapshot_novo` | Full record snapshot after edit |
| `justificativa` | `String` | — | `justificativa` | Reason for edit |
| `dataEdicao` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `data_edicao` | Edit timestamp |

**Relations:**
- `editor: Usuario` — User who made the edit (`EditorRelation`)
- `ponto: RegistroPonto` — The edited time record

**Indexes:**
- `@@index([pontoId])`
- `@@index([editorId])`
- `@@map("tb_historico_edicoes")`

---

### 2.6 `tb_sessoes` — `Sessao`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `String` | `@id @default(uuid()) @db.Uuid` | `id` | PK, UUID |
| `usuarioId` | `String` | `@db.Uuid` | `usuario_id` | FK → Usuario |
| `token` | `String` | `@unique` | `token` | Refresh token (hashed in DB) |
| `tokenType` | `String` | `@default("refresh")` | `token_type` | Token type |
| `ipAddress` | `String?` | — | `ip_address` | Client IP |
| `userAgent` | `String?` | — | `user_agent` | Client user agent |
| `isActive` | `Boolean` | `@default(true)` | `is_active` | Session active flag |
| `criadoEm` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `criado_em` | Created timestamp |
| `expiraEm` | `DateTime` | `@db.Timestamptz(6)` | `expira_em` | Expiration timestamp |

**Relations:**
- `usuario: Usuario` — Session owner

**Indexes:**
- `@@index([usuarioId])`
- `@@index([token])`
- `@@index([expiraEm])` — For cleanup jobs
- `@@map("tb_sessoes")`

---

### 2.7 `tb_cursos` — `Curso`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `Int` | `@id @default(autoincrement())` | `id` | Auto-increment PK |
| `empresaId` | `String` | `@db.Uuid` | `empresa_id` | FK → Empresa |
| `nome` | `String` | — | `nome` | Course name |
| `descricao` | `String?` | — | `descricao` | Description |
| `ativo` | `Boolean` | `@default(true)` | `ativo` | Active flag |
| `criadoEm` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `criado_em` | Created |
| `atualizadoEm` | `DateTime` | `@updatedAt @db.Timestamptz(6)` | `atualizado_em` | Updated |

**Relations:**
- `aulas: Aula[]` — Lessons in this course
- `empresa: Empresa` — Owner company (`onDelete: Cascade`)
- `professorCursos: ProfessorCurso[]` — Professor assignments
- `turmas: Turma[]` — Classes of this course

**Indexes:**
- `@@index([empresaId])`
- `@@map("tb_cursos")`

---

### 2.8 `tb_turmas` — `Turma`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `Int` | `@id @default(autoincrement())` | `id` | Auto-increment PK |
| `empresaId` | `String` | `@db.Uuid` | `empresa_id` | FK → Empresa |
| `nome` | `String` | — | `nome` | Class name |
| `cursoId` | `Int` | — | `curso_id` | FK → Curso |
| `professorId` | `String` | `@db.Uuid` | `professor_id` | FK → Usuario (professor) |
| `diaSemana` | `Int` | — | `dia_semana` | 0=Sun ... 6=Sat |
| `horarioInicio` | `String` | — | `horario_inicio` | Start time (HH:MM) |
| `horarioFim` | `String?` | — | `horario_fim` | End time (HH:MM) |
| `ativo` | `Boolean` | `@default(true)` | `ativo` | Active flag |
| `criadoEm` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `criado_em` | Created |
| `atualizadoEm` | `DateTime` | `@updatedAt @db.Timestamptz(6)` | `atualizado_em` | Updated |
| `dataRemocao` | `DateTime?` | `@db.Timestamptz(6)` | `data_remocao` | Soft delete timestamp |

**Relations:**
- `aulas: TurmaAula[]` — Scheduled lessons
- `curso: Curso` — Parent course (`onDelete: Cascade`)
- `empresa: Empresa` — Owner company (`onDelete: Cascade`)
- `professor: Usuario` — Teacher (`TurmaProfessor` relation)

**Indexes:**
- `@@index([empresaId])`
- `@@index([cursoId])`
- `@@index([professorId])`
- `@@map("tb_turmas")`

---

### 2.9 `tb_aulas` — `Aula`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `Int` | `@id @default(autoincrement())` | `id` | Auto-increment PK |
| `empresaId` | `String` | `@db.Uuid` | `empresa_id` | FK → Empresa |
| `cursoId` | `Int` | — | `curso_id` | FK → Curso |
| `numero` | `Int` | — | `numero` | Lesson number in course |
| `titulo` | `String` | — | `titulo` | Lesson title |
| `descricao` | `String?` | — | `descricao` | Description |

**Relations:**
- `curso: Curso` — Parent course (`onDelete: Cascade`)
- `empresa: Empresa` — Owner company (`onDelete: Cascade`)
- `turmaAulas: TurmaAula[]` — Scheduled instances

**Indexes:**
- `@@index([empresaId])`
- `@@index([cursoId])`
- `@@map("tb_aulas")`

---

### 2.10 `tb_cargos` — `Cargo`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `Int` | `@id @default(autoincrement())` | `id` | Auto-increment PK |
| `empresaId` | `String` | `@db.Uuid` | `empresa_id` | FK → Empresa |
| `nome` | `String` | — | `nome` | Role name |
| `descricao` | `String?` | — | `descricao` | Description |
| `isProtegido` | `Boolean` | `@default(false)` | `is_protegido` | Cannot be deleted |
| `criadoEm` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `criado_em` | Created |
| `atualizadoEm` | `DateTime` | `@updatedAt @db.Timestamptz(6)` | `atualizado_em` | Updated |

**Relations:**
- `empresa: Empresa` — Owner (`onDelete: Cascade`)
- `funcionarios: FuncionarioCargo[]` — User assignments

**Indexes:**
- `@@index([empresaId])`
- `@@map("tb_cargos")`

---

### 2.11 `tb_funcionario_cargos` — `FuncionarioCargo`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `Int` | `@id @default(autoincrement())` | `id` | Auto-increment PK |
| `empresaId` | `String` | `@db.Uuid` | `empresa_id` | FK → Empresa |
| `funcionarioId` | `String` | `@db.Uuid` | `funcionario_id` | FK → Usuario |
| `cargoId` | `Int` | — | `cargo_id` | FK → Cargo |
| `ativo` | `Boolean` | `@default(true)` | `ativo` | Active assignment |
| `dataAtribuicao` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `data_atribuicao` | Assignment date |
| `dataRemocao` | `DateTime?` | `@db.Timestamptz(6)` | `data_remocao` | Removal date (soft) |
| `atribuidoPor` | `String?` | `@db.Uuid` | `atribuido_por` | Assigner user ID |
| `removidoPor` | `String?` | `@db.Uuid` | `removido_por` | Remover user ID |

**Relations:**
- `cargo: Cargo` — The role
- `empresa: Empresa` — Company (`onDelete: Cascade`)
- `funcionario: Usuario` — The employee

**Indexes:**
- `@@index([empresaId])`
- `@@index([funcionarioId])`
- `@@index([cargoId])`
- `@@map("tb_funcionario_cargos")`

---

### 2.12 `tb_professor_cursos` — `ProfessorCurso`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `Int` | `@id @default(autoincrement())` | `id` | Auto-increment PK |
| `empresaId` | `String` | `@db.Uuid` | `empresa_id` | FK → Empresa |
| `funcionarioId` | `String` | `@db.Uuid` | `funcionario_id` | FK → Usuario |
| `cursoId` | `Int` | — | `curso_id` | FK → Curso |
| `ativo` | `Boolean` | `@default(true)` | `ativo` | Active assignment |
| `criadoEm` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `criado_em` | Created |

**Relations:**
- `curso: Curso` — The course
- `empresa: Empresa` — Company (`onDelete: Cascade`)
- `funcionario: Usuario` — The professor

**Indexes:**
- `@@index([empresaId])`
- `@@index([funcionarioId])`
- `@@index([cursoId])`
- `@@map("tb_professor_cursos")`

---

### 2.13 `tb_turma_aulas` — `TurmaAula`

| Field | Type | Constraints | Map | Description |
|-------|------|-------------|-----|-------------|
| `id` | `Int` | `@id @default(autoincrement())` | `id` | Auto-increment PK |
| `empresaId` | `String` | `@db.Uuid` | `empresa_id` | FK → Empresa |
| `turmaId` | `Int` | — | `turma_id` | FK → Turma |
| `aulaId` | `Int` | — | `aula_id` | FK → Aula |
| `dataRealizacao` | `DateTime?` | `@db.Timestamptz(6)` | `data_realizacao` | Actual date taught |
| `marcadaPor` | `String?` | `@db.Uuid` | `marcada_por` | User who marked |
| `desmarcadaPor` | `String?` | `@db.Uuid` | `desmarcada_por` | User who unmarked |
| `updatedAt` | `DateTime` | `@default(now()) @db.Timestamptz(6)` | `updated_at` | Last update |
| `concluida` | `Boolean` | `@default(false)` | `concluida` | Completed flag |

**Relations:**
- `aula: Aula` — The lesson (`onDelete: Cascade`)
- `empresa: Empresa` — Company (`onDelete: Cascade`)
- `turma: Turma` — The class (`onDelete: Cascade`)

**Indexes:**
- `@@index([empresaId])`
- `@@index([turmaId])`
- `@@index([aulaId])`
- `@@index([dataRealizacao])`
- `@@map("tb_turma_aulas")`

---

## 3. All Enums with Values

### 3.1 `tp_usuario` — `TipoUsuario`

| Value | Description |
|-------|-------------|
| `super_admin` | Platform super administrator (no empresaId, global access) |
| `administrador` | Company administrator (manages users, courses, settings) |
| `colaborador` | Regular employee/student (records time, attends classes) |

**Default:** `colaborador`

---

### 3.2 `tp_status_ponto` — `StatusPonto`

| Value | Description | Business Meaning |
|-------|-------------|------------------|
| `verde` | Complete day | All 4 punches present, within tolerances |
| `amarelo` | Partial/Warning | Missing 1-2 punches or minor tolerance issues |
| `vermelho` | Critical | Missing 3+ punches, major violations |
| `incompleto` | Default/Incomplete | Less than 4 punches, not yet evaluated |

**Default:** `incompleto`

---

## 4. Key Relationships Explained

### 4.1 Multi-Tenancy Root: `Empresa`

`Empresa` is the **root aggregate** for multi-tenancy. Almost every model carries `empresaId` (FK to `Empresa`) enabling:
- **Row-Level Security (RLS)** policies per company
- **Cascade deletes** when company is deactivated
- **Query scoping** by `empresaId` in all repositories

> **Exception:** `Usuario` has nullable `empresaId` to support `super_admin` users who belong to no company.

### 4.2 Time Tracking Core

```
Usuario 1 ──< RegistroPonto >── 1 Usuario (owner)
RegistroPonto 1 ──< HistoricoEdicao >── 1 Usuario (editor)
```

- **One record per user per day** enforced by `@@unique([usuarioId, dataRegistro])`
- **Full audit trail** via `HistoricoEdicao` with JSON snapshots (before/after)
- **Soft edit flag** `editado` on `RegistroPonto` for quick filtering

### 4.3 Academic Structure

```
Empresa 1 ──< Curso
Curso 1 ──< Aula (lessons in curriculum)
Curso 1 ──< Turma (class instances)
Turma 1 ──< TurmaAula (scheduled lessons)
Aula 1 ──< TurmaAula
Usuario (professor) 1 ──< Turma
Usuario (professor) 1 ──< ProfessorCurso >── 1 Curso
```

- `Curso` = curriculum (e.g., "JavaScript Básico")
- `Aula` = lesson within curriculum (ordered by `numero`)
- `Turma` = class instance with schedule, professor, students
- `TurmaAula` = specific lesson occurrence (can be marked complete)

### 4.4 HR / Role Management

```
Empresa 1 ──< Cargo (roles)
Empresa 1 ──< FuncionarioCargo >── 1 Usuario (employee)
Cargo 1 ──< FuncionarioCargo
```

- `FuncionarioCargo` is a **temporal assignment** with `dataAtribuicao` / `dataRemocao`
- Tracks `atribuidoPor` / `removidoPor` for accountability
- `ativo` flag for current vs historical assignments

---

## 5. Multi-Tenancy Strategy (`empresaId` Everywhere)

### 5.1 Design Principle

**Every tenant-scoped model includes `empresaId`** — even when reachable via relations. This enables:

| Benefit | Implementation |
|---------|----------------|
| **RLS Policies** | `CREATE POLICY ... USING (empresa_id = current_setting('app.current_empresa_id')::uuid)` |
| **Sharding Ready** | Partition by `empresaId` for horizontal scaling |
| **Query Performance** | Direct index on `empresaId` without joins |
| **Audit Isolation** | `HistoricoEdicao` traces to `empresaId` via `pontoId` → `usuarioId` → `empresaId` |

### 5.2 Models with `empresaId`

| Model | Type | Cascade Delete |
|-------|------|----------------|
| `ConfiguracaoEmpresa` | `String @unique` | Yes (one-to-one) |
| `Usuario` | `String?` | Yes (nullable for super_admin) |
| `Curso` | `String` | Yes |
| `Turma` | `String` | Yes |
| `Aula` | `String` | Yes |
| `Cargo` | `String` | Yes |
| `FuncionarioCargo` | `String` | Yes |
| `ProfessorCurso` | `String` | Yes |
| `TurmaAula` | `String` | Yes |
| `RegistroPonto` | *via Usuario* | Indirect |
| `HistoricoEdicao` | *via Ponto/Usuario* | Indirect |
| `Sessao` | *via Usuario* | Indirect |

### 5.3 Super Admin Exception

```prisma
model Usuario {
  empresaId String?  // NULLABLE — super_admin has no company
  ...
}
```

- `super_admin` users have `empresaId = null`
- Application layer must bypass tenant scoping for `super_admin`
- RLS policy: `USING (empresa_id = current_setting(...) OR current_setting('app.user_role') = 'super_admin')`

---

## 6. Soft Delete Patterns

### 6.1 Dual Strategy

| Model | Soft Delete Fields | Hard Delete Protection |
|-------|-------------------|------------------------|
| `Empresa` | `ativo Boolean @default(true)` | — |
| `Usuario` | `ativo Boolean`, `deletedAt DateTime?`, `inhabilitado Boolean` | — |
| `Turma` | `ativo Boolean`, `dataRemocao DateTime?` | — |
| `Curso` | `ativo Boolean` | — |
| `Cargo` | `ativo Boolean` (implied), `isProtegido Boolean` | `isProtegido` prevents delete |
| `Aula` | *none* (cascade from Curso) | — |

### 6.2 Query Conventions

```prisma
// Standard active filter (applied in repository base)
where: {
  ativo: true,
  deletedAt: null,        // for models with deletedAt
  dataRemocao: null,      // for Turma
  empresa: { ativo: true } // ensure parent company active
}
```

### 6.3 `Usuario` Special Case

Three flags for different semantics:

| Flag | Meaning | Use Case |
|------|---------|----------|
| `ativo` | General active/inactive | UI filtering, login allowed |
| `deletedAt` | Soft delete timestamp | Audit trail, GDPR "forget" |
| `inhabilitado` | Disabled by admin | Suspension, compliance hold |

> **Rule:** `deletedAt` is set only on explicit "delete" action. `inhabilitado` is for temporary disable. Both block login.

---

## 7. Audit Table: `HistoricoEdicao` (`tb_historico_edicoes`)

### 7.1 Purpose

Complete immutable audit trail for **time record modifications** (LGPD/CLT compliance).

### 7.2 Schema Recap

| Field | Purpose |
|-------|---------|
| `pontoId` | FK to edited `RegistroPonto` |
| `editorId` | FK to `Usuario` who made the edit |
| `snapshotAnterior` | Full JSON of record **before** edit |
| `snapshotNovo` | Full JSON of record **after** edit |
| `justificativa` | Required free-text reason (legal requirement) |
| `dataEdicao` | Timestamp of edit |

### 7.3 JSON Snapshot Structure

```json
{
  "id": "uuid",
  "usuarioId": "uuid",
  "dataRegistro": "2025-01-15",
  "totalTrabalhado": "08:00",
  "tempoAlmoco": "01:00",
  "status": "verde",
  "editado": false,
  "horaEntrada": "08:00:00-03:00",
  "saidaAlmoco": "12:00:00-03:00",
  "retornoAlmoco": "13:00:00-03:00",
  "horaSaida": "18:00:00-03:00",
  "faltou": false,
  "feriado": false
}
```

### 7.4 Query Patterns

```sql
-- Full history for a record
SELECT * FROM tb_historico_edicoes WHERE ponto_id = $1 ORDER BY data_edicao DESC;

-- All edits by an editor
SELECT * FROM tb_historico_edicoes WHERE editor_id = $1 ORDER BY data_edicao DESC;

-- Company-wide audit (via joins)
SELECT he.* FROM tb_historico_edicoes he
JOIN tb_registros_ponto rp ON he.ponto_id = rp.id
JOIN tb_usuarios u ON rp.usuario_id = u.id
WHERE u.empresa_id = $1;
```

### 7.5 Indexes

```sql
CREATE INDEX idx_historico_ponto_id ON tb_historico_edicoes (ponto_id);
CREATE INDEX idx_historico_editor_id ON tb_historico_edicoes (editor_id);
```

---

## 8. Session Management: `Sessao` (`tb_sessoes`)

### 8.1 Purpose

Refresh token storage for JWT-based authentication with device tracking.

### 8.2 Schema Recap

| Field | Purpose |
|-------|---------|
| `token` | **Unique** hashed refresh token (never store plain) |
| `tokenType` | `"refresh"` | `"access"` (future) |
| `ipAddress` | Client IP for anomaly detection |
| `userAgent` | Device fingerprinting |
| `isActive` | Revocation flag (logout, security events) |
| `expiraEm` | Expiration (e.g., 30 days for refresh) |

### 8.3 Token Rotation Flow

```
1. Login → issue access_token (15min) + refresh_token (30d)
2. Store hash(refresh_token) in Sessao
3. On refresh: verify hash, rotate → new tokens, invalidate old Sessao
4. On logout: set isActive = false
5. Cron: DELETE WHERE expiraEm < NOW() AND isActive = false
```

### 8.4 Security Notes

- **Never log raw tokens** — only hashes
- `token` column has `@@index` + `@unique` for fast lookup
- `expiraEm` index enables cleanup job
- Consider adding `revokedAt` timestamp for audit

### 8.5 RLS Policy Example

```sql
CREATE POLICY sessao_tenant_isolation ON tb_sessoes
  USING (
    usuario_id IN (
      SELECT id FROM tb_usuarios WHERE empresa_id = current_setting('app.current_empresa_id')::uuid
    )
  );
```

---

## 9. RLS (Row-Level Security) Readiness Notes

### 9.1 Current State

**RLS is NOT enabled** in the current schema. This document defines the **readiness plan** for when Supabase/PostgreSQL RLS is activated.

### 9.2 Required Setup

```sql
-- 1. Enable RLS on all tenant tables
ALTER TABLE tb_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_registros_ponto ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_historico_edicoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_sessoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_cursos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_turmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_aulas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_cargos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_funcionario_cargos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_professor_cursos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_turma_aulas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_configuracoes_empresa ENABLE ROW LEVEL SECURITY;

-- 2. Set session context on each request (middleware)
SET LOCAL app.current_empresa_id = 'uuid-from-jwt';
SET LOCAL app.user_role = 'role-from-jwt';
SET LOCAL app.user_id = 'uuid-from-jwt';
```

### 9.3 Policy Templates

#### 9.3.1 Company Members (administrador, colaborador)

```sql
-- Usuario: can see users in same company
CREATE POLICY usuario_tenant_read ON tb_usuarios
  FOR SELECT USING (
    empresa_id = current_setting('app.current_empresa_id')::uuid
    OR current_setting('app.user_role') = 'super_admin'
  );

-- Usuario: can update own profile
CREATE POLICY usuario_self_update ON tb_usuarios
  FOR UPDATE USING (id = current_setting('app.user_id')::uuid);

-- RegistroPonto: own records + company admins see all
CREATE POLICY ponto_tenant_access ON tb_registros_ponto
  FOR ALL USING (
    usuario_id IN (
      SELECT id FROM tb_usuarios WHERE empresa_id = current_setting('app.current_empresa_id')::uuid
    )
    OR current_setting('app.user_role') = 'super_admin'
  );
```

#### 9.3.2 Super Admin Bypass

All policies must include:
```sql
OR current_setting('app.user_role') = 'super_admin'
```

#### 9.3.3 Session Context Setup (Prisma Middleware)

```typescript
// prisma/middleware/rls.ts
export const rlsMiddleware: Prisma.Middleware = async (params, next) => {
  const { empresaId, userId, userRole } = getRequestContext(); // from JWT
  
  await params.prisma.$executeRawUnsafe(
    `SET LOCAL app.current_empresa_id = $1`,
    empresaId ?? '00000000-0000-0000-0000-000000000000'
  );
  await params.prisma.$executeRawUnsafe(
    `SET LOCAL app.user_id = $1`,
    userId
  );
  await params.prisma.$executeRawUnsafe(
    `SET LOCAL app.user_role = $1`,
    userRole
  );
  
  return next(params);
};
```

### 9.4 Migration Checklist for RLS Activation

- [ ] Enable RLS on all 13 tenant tables
- [ ] Create policies for SELECT/INSERT/UPDATE/DELETE per role
- [ ] Add `super_admin` bypass to every policy
- [ ] Implement Prisma middleware for `SET LOCAL`
- [ ] Test with multi-tenant integration tests
- [ ] Verify performance (EXPLAIN ANALYZE with RLS)
- [ ] Document policy matrix in `docs/RLS_POLICIES.md`

---

## 10. Migration History Reference

> **Source:** `backend/prisma/migrations/` (managed by Prisma Migrate)

| Migration | Date | Description |
|-----------|------|-------------|
| `20241101000000_init` | 2024-11-01 | Initial schema: Empresa, Usuario, RegistroPonto, Cargo, Curso, Turma, Aula |
| `20241115000000_add_historico_edicao` | 2024-11-15 | Add `HistoricoEdicao` audit table with JSON snapshots |
| `20241201000000_add_sessao` | 2024-12-01 | Add `Sessao` for refresh token management |
| `20241215000000_add_configuracao_empresa` | 2024-12-15 | Add `ConfiguracaoEmpresa` (one-to-one with Empresa) |
| `20250110000000_add_professor_curso_turma_aula` | 2025-01-10 | Academic module: ProfessorCurso, TurmaAula, enhanced Turma/Aula |
| `20250201000000_add_funcionario_cargo_temporal` | 2025-02-01 | Temporal role assignments with dataRemocao, atribuidoPor |
| `20250301000000_add_turma_soft_delete` | 2025-03-01 | Add `dataRemocao` to Turma for soft delete |
| `20250401000000_add_usuario_inhabilitado` | 2025-04-01 | Add `inhabilitado` flag to Usuario (distinct from soft delete) |
| `20250515000000_add_turma_aula_aula_timestamps` | 2025-05-15 | Add `updatedAt`, `marcadaPor`, `desmarcadaPor` to TurmaAula |

### 10.1 Current Migration Status

```bash
# Check status
cd backend && npx prisma migrate status

# Apply pending
cd backend && npx prisma migrate deploy

# Generate client after schema changes
cd backend && npx prisma generate
```

### 10.2 Naming Convention

```
YYYYMMDDHHMMSS_descriptive_name
```

- Timestamp: UTC when migration created
- Description: snake_case, imperative mood
- Example: `20250615143000_add_feriado_to_registro_ponto`

### 10.3 Rollback Procedure

```bash
# Prisma Migrate doesn't support down migrations
# Procedure:
# 1. Create new migration reversing changes
# 2. npx prisma migrate deploy
# 3. If data loss risk: restore from backup first
```

---

## Appendix A: Table Map (Prisma Model → PostgreSQL Table)

| Prisma Model | PostgreSQL Table |
|--------------|------------------|
| `Empresa` | `tb_empresas` |
| `ConfiguracaoEmpresa` | `tb_configuracoes_empresa` |
| `Usuario` | `tb_usuarios` |
| `RegistroPonto` | `tb_registros_ponto` |
| `HistoricoEdicao` | `tb_historico_edicoes` |
| `Sessao` | `tb_sessoes` |
| `Curso` | `tb_cursos` |
| `Turma` | `tb_turmas` |
| `Aula` | `tb_aulas` |
| `Cargo` | `tb_cargos` |
| `FuncionarioCargo` | `tb_funcionario_cargos` |
| `ProfessorCurso` | `tb_professor_cursos` |
| `TurmaAula` | `tb_turma_aulas` |

---

## Appendix B: Enum Map (Prisma Enum → PostgreSQL Type)

| Prisma Enum | PostgreSQL Type | Values |
|-------------|-----------------|--------|
| `TipoUsuario` | `tp_usuario` | `super_admin`, `administrador`, `colaborador` |
| `StatusPonto` | `tp_status_ponto` | `verde`, `amarelo`, `vermelho`, `incompleto` |

---

## Appendix C: Index Reference

### Composite / Multi-Column Indexes

| Table | Columns | Purpose |
|-------|---------|---------|
| `tb_usuarios` | `(empresa_id, tipo)` | Filter users by company + role |
| `tb_registros_ponto` | `(usuario_id, data_registro)` | Unique constraint + range queries |
| `tb_historico_edicoes` | `(ponto_id)` | Audit trail per record |
| `tb_historico_edicoes` | `(editor_id)` | Audit trail per editor |
| `tb_sessoes` | `(usuario_id)` | Active sessions per user |
| `tb_sessoes` | `(token)` | Token lookup (unique) |
| `tb_sessoes` | `(expira_em)` | Cleanup job |
| `tb_turmas` | `(empresa_id, curso_id)` | Company courses |
| `tb_turmas` | `(professor_id)` | Professor's classes |
| `tb_funcionario_cargos` | `(empresa_id, funcionario_id, cargo_id)` | Triple lookup |
| `tb_professor_cursos` | `(empresa_id, funcionario_id, curso_id)` | Triple lookup |
| `tb_turma_aulas` | `(empresa_id, turma_id, aula_id, data_realizacao)` | Schedule queries |

---

## Appendix D: Foreign Key Graph (Cascade Rules)

```
Empresa (CASCADE) → ConfiguracaoEmpresa
Empresa (CASCADE) → Curso → Aula
Empresa (CASCADE) → Curso → Turma
Empresa (CASCADE) → Turma → TurmaAula
Empresa (CASCADE) → Aula → TurmaAula
Empresa (CASCADE) → Cargo → FuncionarioCargo
Empresa (CASCADE) → FuncionarioCargo
Empresa (CASCADE) → ProfessorCurso
Empresa (CASCADE) → TurmaAula
Empresa (CASCADE) → Usuario (SET NULL on usuario.empresaId)
Usuario (CASCADE) → RegistroPonto → HistoricoEdicao
Usuario (CASCADE) → Sessao
Usuario (CASCADE) → FuncionarioCargo
Usuario (CASCADE) → ProfessorCurso
Usuario (CASCADE) → Turma (professor)
Usuario (SET NULL) → HistoricoEdicao (editor)
```

> **Note:** `Empresa → Usuario` uses `onDelete: Cascade` but `empresaId` is nullable on `Usuario`. Super admins survive company deletion.

---

## Appendix E: Naming Conventions Reference

| Element | Convention | Example |
|---------|------------|---------|
| Tables | `tb_` + snake_case plural | `tb_registros_ponto` |
| Columns | snake_case | `data_registro`, `empresa_id` |
| Primary Keys | `id` (UUID) or `id` (Int autoinc) | — |
| Foreign Keys | `<singular>_id` | `empresa_id`, `usuario_id` |
| Indexes | `idx_<table>_<columns>` | `idx_tb_usuarios_empresa_id_tipo` |
| Unique Constraints | `unq_<table>_<columns>` | `unq_usuario_data` |
| Enums | `tp_` + singular | `tp_usuario`, `tp_status_ponto` |
| Prisma Models | PascalCase singular | `RegistroPonto` |
| Prisma Fields | camelCase | `dataRegistro` |

---

**End of DATABASE.md**  
*Generated from `backend/prisma/schema.prisma` — keep in sync with migrations.*