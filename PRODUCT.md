# PRODUCT.md — Bate Pontos Padrão
## Documento de Produto — Especificação Funcional Completa

> **Propósito:** Documento oficial com TODAS as funcionalidades planejadas e implementadas do sistema **Bate Pontos Padrão**.
> Versão consolidada a partir de: código-fonte, openspec SDD, docs/ e testes de regressão.
>
> **Versão:** 2.0.0 | **Última atualização:** 2026-07-29
> **Origem:** Nasceu do projeto **BatePontos** (Jumper Escola) e evoluiu para SaaS multi-empresa com Stripe.

---

## Índice

1. [Visão Geral do Produto](#1-visão-geral-do-produto)
2. [Arquitetura do Sistema](#2-arquitetura-do-sistema)
3. [Usuários e Papéis](#3-usuários-e-papéis)
4. [Módulos do Sistema](#4-módulos-do-sistema)
5. [Fluxos Principais](#5-fluxos-principais)
6. [Telas e Funcionalidades Detalhadas](#6-telas-e-funcionalidades-detalhadas)
7. [Sistema de Tematização (3 Capas CSS)](#7-sistema-de-tematização-3-capas-css)
8. [Regras de Negócio Críticas](#8-regras-de-negócio-críticas)
9. [API — Endpoints Completos](#9-api--endpoints-completos)
10. [Modelo de Dados](#10-modelo-de-dados)
11. [Segurança](#11-segurança)
12. [Pagamentos (Stripe)](#12-pagamentos-stripe)
13. [Módulo Pedagógico](#13-módulo-pedagógico)
14. [Funcionalidades Planejadas (Próximas Versões)](#14-funcionalidades-planejadas-próximas-versões)
15. [Edge Cases](#15-edge-cases)
16. [Bugs Conhecidos e Limitações](#16-bugs-conhecidos-e-limitações)
17. [Glossário](#17-glossário)

---

## 1. Visão Geral do Produto

### O que é
**Bate Pontos Padrão** é um sistema web completo de controle de ponto eletrônico com arquitetura multi-empresa (SaaS), desenvolvido para:

- **Escolas e instituições de ensino** — controle de ponto de professores + módulo pedagógico (cursos, turmas, aulas, cargos)
- **Empresas de médio/grande porte** — múltiplas filiais, cargos, jornadas flexíveis
- **Escritórios de contabilidade/RH** — auditar e exportar espelhos de ponto em Excel

### Diferenciais Competitivos
- Multi-tenancy nativo (dados 100% isolados por empresa)
- Branding dinâmico por empresa (logo, cor primária)
- Super Admin para gestão centralizada de múltiplas empresas
- Stripe integrado (trial 15 dias + assinatura mensal)
- Tema neutro na página de login (BatePontosApp) + tema da empresa pós-autenticação
- Auditoria completa de edições (tb_historico_edicoes com snapshot antes/depois)

### Stack Tecnológico

| Camada | Tecnologia |
|---|---|
| **Frontend** | React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + React Hook Form + Zod |
| **Backend** | Node.js 20 + Express 4 + TypeScript + Prisma ORM 5 |
| **Banco de dados** | PostgreSQL 15 (Neon) + RLS policies |
| **Auth** | JWT (Access 15min + Refresh 7 dias com rotação) |
| **Deploy** | Netlify (Frontend) + Render/Ubuntu+Nginx+PM2 (Backend) |
| **Pagamentos** | Stripe (assinaturas, trial de 15 dias) |
| **CI** | GitHub Actions (configurado) |

---

## 2. Arquitetura do Sistema

### 2.1 Multi-tenancy (Isolamento por Empresa)

O sistema utiliza **multi-tenancy no nível de aplicação** com defesa em profundidade via RLS (Row-Level Security) no PostgreSQL.

**Mecanismo de isolamento:**
1. **JWT contém `empresaId`** — extraído no middleware `autenticar()`
2. **Controllers filtram por `empresaId`** — `where: { empresaId: req.usuario!.empresaId }`
3. **Super Admin** — `empresaId = null` no JWT, bypass de filtro nos controllers
4. **RLS (safety net)** — `fn_usuario_empresa_id()` + `fn_usuario_eh_super_admin()` nas policies
5. **Admin de empresa** vê apenas dados da própria empresa

### 2.2 Camadas de Tematização (Branding)

O sistema possui **3 camadas de variáveis CSS** para garantir isolamento visual:

| Camada | Nome | Ativação | Descrição |
|---|---|---|---|
| Layer 1 | Default | Sempre (CSS base) | Cor verde #a6d63d — fallback global |
| Layer 2 | LoginPage | Ao montar /login | Força tema neutro BatePontosApp (reset + override) |
| Layer 3 | Empresa | Pós-autenticação | Aplica cor e logo da empresa via `applyPalette()` |

### 2.3 Decisões Arquiteturais (ADRs)

| ID | Decisão | Rationale |
|---|---|---|
| ADR-01 | `empresa_id = null` para super_admin | Evita tabela separada `tb_super_admins`; usa enum existente `tp_usuario` |
| ADR-02 | LoginPage sempre neutra | Segurança visual: nenhum branding de empresa antes do login |
| ADR-03 | RLS como safety net, não camada primária | Prisma usa connection pooling; session vars não persistem entre queries |
| ADR-04 | Soft delete como padrão | Dados preservados para auditoria e LGPD |
| ADR-05 | Stripe webhooks para status de assinatura | Processamento assíncrono sem travar o fluxo do usuário |

---

## 3. Usuários e Papéis

### 3.1 Lista de Papéis

| Papel | Enum | empresaId | Acesso |
|---|---|---|---|
| **Super Admin** | `super_admin` | `null` | Global — todas as empresas |
| **Administrador** | `administrador` | UUID da empresa | Restrito à própria empresa |
| **Colaborador** | `colaborador` | UUID da empresa | Apenas próprio usuário |

### 3.2 Matriz de Permissões

#### Autenticação

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `POST /api/auth/login` | ✅ | ✅ | ✅ |
| `POST /api/auth/logout` | ✅ | ✅ | ✅ |
| `POST /api/auth/refresh` | ✅ | ✅ | ✅ |
| `PATCH /api/auth/password` | ✅ | ✅ | ✅ |
| `POST /api/auth/admin/reset-password/:userId` | ❌ | ✅ (da empresa) | ✅ (qualquer) |

#### Ponto

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `POST /api/ponto/marcar` | ✅ | ✅ | ✅ |
| `POST /api/ponto/adicionar-dia` | ✅ (mês atual) | ✅ (via preencher-faltantes) | ✅ |
| `GET /api/ponto/hoje` | ✅ (próprio) | ✅ (próprio) | ✅ (próprio) |
| `GET /api/ponto/espelho` | ✅ (próprio) | ✅ (próprio) | ✅ (próprio) |
| `PATCH /api/ponto/editar/:id` | ✅ (próprio) | ✅ (da empresa) | ✅ (qualquer) |
| `GET /api/ponto/exportar-excel` | ✅ (próprio) | ✅ (da empresa) | ✅ (qualquer) |

#### Admin (Empresa)

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `GET /api/admin/relatorio/geral` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `GET /api/admin/relatorio/detalhado` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `POST /api/admin/relatorio/preencher-faltantes` | ❌ | ✅ (meses passados) | ✅ |
| `GET /api/admin/usuarios` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `POST /api/admin/usuarios` | ❌ | ✅ (da empresa) | ✅ (qualquer) |
| `PATCH /api/admin/usuarios/:id` | ❌ | ✅ (da empresa) | ✅ (qualquer) |
| `DELETE /api/admin/usuarios/:id` | ❌ | ✅ (soft delete) | ✅ (soft delete) |
| `GET /api/admin/empresa` | ❌ | ✅ (própria) | ✅ (própria) |
| `PATCH /api/admin/empresa` | ❌ | ✅ (logo, cor, carga horária) | ✅ (tudo, inclusive nome) |

#### Pedagógico

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `GET /api/admin/cursos` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `POST /api/admin/cursos` | ❌ | ✅ | ✅ |
| `GET /api/admin/turmas` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `POST /api/admin/turmas` | ❌ | ✅ | ✅ |
| `GET /api/admin/cargos` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `POST /api/admin/cargos` | ❌ | ✅ | ✅ |

#### Super Admin (Gestão Global)

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `GET /api/super/empresas` | ❌ | ❌ | ✅ |
| `POST /api/super/empresas` | ❌ | ❌ | ✅ |
| `GET /api/super/empresas/:id` | ❌ | ❌ | ✅ |
| `PATCH /api/super/empresas/:id` | ❌ | ❌ | ✅ |
| `DELETE /api/super/empresas/:id` | ❌ | ❌ | ✅ |
| `GET /api/super/empresas/:id/admins` | ❌ | ❌ | ✅ |
| `POST /api/super/empresas/:id/admins` | ❌ | ❌ | ✅ |
| `PATCH /api/super/empresas/:id/admins/:userId` | ❌ | ❌ | ✅ |
| `DELETE /api/super/empresas/:id/admins/:userId` | ❌ | ❌ | ✅ |

---

## 4. Módulos do Sistema

```
BATE PONTOS PADRÃO
├── 4.1 Auth (JWT)
│   ├── Login, Logout, Refresh Token
│   ├── Troca de senha (própria + reset pelo admin)
│   ├── Rate limit (10 tentativas/15min/IP)
│   └── Forçar troca de senha no primeiro acesso (trocarSenha)
│
├── 4.2 Ponto Eletrônico
│   ├── 4 marcações sequenciais (Entrada, Saída Almoço, Retorno, Saída)
│   ├── Sábado: 2 marcações (Entrada, Saída)
│   ├── Domingo: bloqueado
│   ├── Espelho mensal com status (🟢🟡🔴⬜)
│   ├── Edição com justificativa + auditoria (tb_historico_edicoes)
│   ├── Adicionar dia faltante (mês atual)
│   └── Exportar Excel (.xlsx)
│
├── 4.3 Dashboard Colaborador
│   ├── Relógio ao vivo (BRT)
│   ├── Botões de marcação sequenciais
│   ├── Card do dia com horários
│   └── Header com logo e cor da empresa
│
├── 4.4 Admin (Gestão da Empresa)
│   ├── Dashboard com KPIs (colaboradores, dias completos, irregulares)
│   ├── CRUD de usuários (colaboradores + admins)
│   ├── Relatório geral por mês
│   ├── Relatório detalhado por colaborador
│   ├── Preencher dias faltantes (meses passados)
│   ├── Exportar Excel por colaborador
│   └── Configurações da empresa (logo, cor, carga horária, almoço)
│
├── 4.5 Configurações da Empresa
│   ├── Logo (upload ou URL, max 2MB/5MB)
│   ├── Cor primária (color picker)
│   ├── Carga horária diária (2h–10h, step 30min)
│   └── Tempo máximo de almoço (0–3h, step 15min)
│
├── 4.6 Módulo Pedagógico
│   ├── Cursos (CRUD + aulas ordenadas por número)
│   ├── Turmas (nome, curso, professor, dia da semana, horário)
│   ├── Cargos (CRUD + cargos protegidos isProtegido)
│   └── Aulas (vinculadas a curso, ordenação numérica)
│
├── 4.7 Super Admin (Gestão Global)
│   ├── Dashboard com lista de empresas + cards KPI
│   ├── Criar empresa + admin inicial (transação atômica)
│   ├── Detalhe da empresa com gestão de admins
│   ├── Editar dados cadastrais (nome, slug, ativo)
│   ├── Desativar/reativar empresa (soft delete)
│   ├── Excluir permanentemente (hard delete + cascade)
│   └── Dashboard financeiro (MRR, churn, trials)
│
├── 4.8 Pagamentos (Stripe)
│   ├── Trial automático de 15 dias
│   ├── Assinatura mensal
│   ├── Status: trialing, active, past_due, canceled
│   ├── Cancelar/reativar assinatura
│   └── Portal Stripe para gestão de pagamento
│
├── 4.9 Branding Dinâmico
│   ├── Layer 1: Default (verde #a6d63d)
│   ├── Layer 2: LoginPage neutra (reset + forçar defaults)
│   ├── Layer 3: Empresa pós-auth (applyPalette)
│   ├── Logo visível apenas pós-autenticação
│   └── Super Admin sempre com tema neutro
│
└── 4.10 Auditoria
    ├── tb_historico_edicoes (snapshot antes/depois)
    ├── Justificativa obrigatória (min 10 chars)
    └── Expansível por registro no espelho
```

---

## 5. Fluxos Principais

### 5.1 Fluxo de Login

```
[Usuário acessa /login]
    ↓ Tema BatePontosApp neutro (Layer 2)
    ↓ Preenche email + senha
    ↓ Backend valida credenciais
    ├── ERRO: credenciais inválidas → mensagem de erro
    ├── ERRO: conta inativa → "usuário inativo"
    ├── ERRO: empresa inativa → "empresa inativa"
    ├── ERRO: rate limit → 429
    └── OK: retorna accessToken + refreshToken + dados
            ↓ AuthContext armazena tokens
            ↓ Se trocarSenha=true → /trocar-senha
            ↓ Se tipo !== super_admin → loadEmpresaBranding() → applyPalette()
            ↓ Se tipo === super_admin → resetPalette() (neutro)
            ├── colaborador → /dashboard
            ├── administrador → /admin
            └── super_admin → /super
```

### 5.2 Fluxo de Marcação de Ponto

```
[Colaborador acessa /dashboard]
    ↓ GET /ponto/hoje carrega registro do dia
    ↓ Botão disponível conforme sequência:

Sequência NORMAL (Segunda a Sexta):
  1. ENTRADA → hora_entrada registrada
  2. SAÍDA ALMOÇO → saida_almoco registrada
  3. RETORNO ALMOÇO → retorno_almoco registrada
  4. SAÍDA → hora_saida → DIA COMPLETO (verde)

Sequência SÁBADO:
  1. ENTRADA → hora_entrada
  2. SAÍDA → hora_saida → DIA COMPLETO

Bloqueios:
  ❌ DOMINGO → 400 proibido
  ❌ Pular etapa → 400 sequência violada
  ❌ Marcar 2x mesmo tipo → 400 duplicado
  ✅ Dia completo → todos os botões desabilitados

Cálculo de status:
  - calcularTotaisERegistro(registro, dow) → status, totalTrabalhado, tempoAlmoco
  - Recalculado em: marcarPonto, editarPonto, obterEspelho
```

### 5.3 Fluxo de Edição de Ponto

```
[Usuário acessa /espelho]
    ↓ Clica em registro para editar
    ↓ Preenche justificativa (min 10 chars)
    ↓ Preenche horários (HH:mm)
    ↓ Salva
    ├── ERRO: horários fora de sequência → validação
    ├── ERRO: justificativa < 10 chars → validação
    └── OK: atualizado + entrada em tb_historico_edicoes
              ↓ Status recalculado (calcularTotaisERegistro)
              ↓ Ícone "editado" aparece no espelho
              ↓ Histórico expansível na linha
```

### 5.4 Fluxo de Criação de Empresa (Super Admin)

```
[Super Admin acessa /super/empresas/nova]
    ↓ Formulário completo
    ↓ Backend VALIDA em sequência:
      1. Slug único? Se não → 409
      2. Email admin único? Se não → 409
    ↓ Backend CRIA em TRANSAÇÃO ATÔMICA ($transaction):
      → tb_empresas
      → tb_configuracoes_empresa (carga horária, almoço)
      → tb_usuarios (admin com trocarSenha=true, bcrypt cost 12)
    ↓ Se falha em qualquer passo → ROLLBACK total
    ↓ Redireciona para detalhe da empresa
```

### 5.5 Fluxo de Criação de Admin por Empresa

```
[Super Admin em /super/empresas/:id/admins]
    ↓ Clica "Novo Administrador"
    ↓ Preenche: nome, email, CPF, senha
    ↓ Backend:
      1. Verifica empresa existe e está ativa
      2. Verifica email único globalmente
      3. Cria usuário com tipo='administrador', empresaId=:id
      4. trocarSenha=true (admin deve trocar no primeiro acesso)
    ↓ Admin aparece na lista + pode logar imediatamente
```

### 5.6 Fluxo de Assinatura (Stripe)

```
[Empresa criada → trial de 15 dias automático]
    ↓ Admin acessa /assinatura
    ↓ Visualiza status atual
    ├── trialing → badge "Trial (15 dias grátis)" + timer
    ├── active → badge "Ativa"
    ├── past_due → badge "Pagamento pendente" + alerta
    ├── canceled → badge "Cancelada"
    ├── incomplete → badge "Incompleta"
    └── none → badge "Sem assinatura"
    ↓ Ações disponíveis:
      ├── Cancelar (com confirmação)
      ├── Reativar (se cancelada)
      └── Portal Stripe (gerenciar pagamento)
```

---

## 6. Telas e Funcionalidades Detalhadas

### 6.1 Login (`/login`)
**Componente:** `LoginPage.tsx` | **Auth:** Público | **Tema:** Layer 2 (sempre neutro)

| Campo | Tipo | Validação | Obrigatório |
|---|---|---|---|
| Email | email | formato válido | ✅ |
| Senha | password | min 6 chars | ✅ |

**Comportamentos:**
- Tema SEMPRE neutro BatePontosApp (#a6d63d) — NUNCA exibe logo/cor de empresa
- `resetPalette()` + `forceBatePontosDefaults()` no useEffect de montagem
- Remove qualquer CSS variable de empresa anterior
- Botão desabilitado durante loading
- Rate limit: 10 tentativas / 15 min / IP → 429
- Usuário já autenticado → redireciona conforme role
- Se `trocarSenha=true` → redireciona para `/trocar-senha` antes do dashboard
- Se empresa inativa → 401 "Empresa inativa"

### 6.2 Trocar Senha (`/trocar-senha`)
**Componente:** `TrocaSenhaPage.tsx` | **Roles:** todos

| Campo | Validação |
|---|---|
| Senha atual | Obrigatório |
| Nova senha | Mín 8 chars, 1 maiúscula, 1 número |
| Confirmar nova senha | Idêntica à nova |

**Redirecionamento pós-troca:**
- admin → `/admin`
- super_admin → `/super`
- colaborador → `/dashboard`

### 6.3 Dashboard Colaborador (`/dashboard`)
**Componente:** `DashboardColaborador.tsx` | **Roles:** colaborador, administrador

**Estados dos botões:**

| Estado do dia | Botão habilitado |
|---|---|
| Sem registros (seg-sex) | ENTRADA |
| Após entrada | SAÍDA ALMOÇO |
| Após saída almoço | RETORNO ALMOÇO |
| Após retorno | SAÍDA |
| Dia completo | Nenhum |
| Sábado sem registros | ENTRADA |
| Sábado após entrada | SAÍDA |
| Domingo | Nenhum (bloqueado) |

**Header:** Logo da empresa + nome (via `empresaBranding`)
**Tema:** Layer 3 (cores da empresa via `applyPalette()`)

### 6.4 Espelho de Ponto (`/espelho`)
**Componente:** `EspelhoPage.tsx` | **Roles:** colaborador, administrador

**Status por dia:**
- 🟢 verde → completo
- 🟡 amarelo → 1-2 faltas
- 🔴 vermelho → 3+ faltas
- ⬜ incompleto

**Regras de edição:**
- Sequência: Entrada < Saída Almoço < Retorno < Saída
- Justificativa: mínimo 10 caracteres (requisito legal CLT/LGPD)
- Campo null → limpa a marcação
- Status recalculado via `calcularTotaisERegistro()`
- Histórico expansível: editor, data, justificativa, snapshot antes/depois

### 6.5 Dashboard Admin (`/admin`)
**Componente:** `DashboardAdmin.tsx` | **Roles:** administrador, super_admin

**Cards KPI:**
- Total de colaboradores ativos
- Dias completos no mês
- Dias irregulares/incompletos
- Total de admins

**Ações rápidas:**
- Gerir Equipe → `/admin/usuarios`
- Config Empresa → `/admin/empresa/config`
- Cursos → `/admin/cursos`
- Turmas → `/admin/turmas`
- Cargos → `/admin/cargos`
- Assinatura → `/assinatura`

**Tabela da equipe:** clicar em linha abre relatório detalhado.

**Header:** Logo da empresa + nome + cor primária (Layer 3)

### 6.6 Gestão de Usuários (`/admin/usuarios`)
**Componente:** `GestaoUsuariosPage.tsx` | **Roles:** administrador, super_admin

**Campos de criação:**

| Campo | Validação | Obrigatório |
|---|---|---|
| Nome Completo | min 3 chars | ✅ |
| CPF | 11 dígitos + dígitos verificadores | ✅ |
| Email | formato + único por empresa | ✅ |
| Perfil | colaborador ou administrador | ✅ |
| Senha Inicial | min 8 chars | ✅ |

**Funcionalidades:**
- Lista filtrada por empresa (ou todas se super_admin)
- Busca em tempo real por nome/email
- CPF com validação de dígitos verificadores (BUG-001 corrigido)
- Usuário criado → badge "Troca de Senha" (trocarSenha=true)
- Reset senha → flag trocarSenha=true novamente
- Inativar → soft delete (deletedAt + ativo=false)

### 6.7 Relatório Detalhado (`/admin/relatorio?userId=...`)
**Componente:** `RelatorioDetalhadoPage.tsx` | **Roles:** administrador, super_admin

- Visão mensal com navegação entre meses
- Status pills por dia (🟢🟡🔴⬜)
- Histórico de edições expansível
- "Preencher Faltantes": apenas meses PASSADOS (mês atual → bloqueado com mensagem)
- Exportar Excel do colaborador específico

### 6.8 Configurações da Empresa (`/admin/empresa/config`)
**Componente:** `EmpresaConfigPage.tsx` | **Roles:** administrador, super_admin

| Campo | Tipo | Validação | Editável por |
|---|---|---|---|
| Nome | texto (read-only se admin) | — | Apenas super_admin |
| Slug | texto | gerado automático | Apenas super_admin |
| Logo | Upload (JPEG/PNG/GIF/WebP/SVG, máx 2MB) ou URL | Opcional | Admin + super_admin |
| Cor primária | Color picker + hex | Opcional (#RRGGBB) | Admin + super_admin |
| Carga horária diária | Slider 2h–10h, step 30min | Obrigatório | Admin + super_admin |
| Tempo máx. de almoço | Slider 0–3h, step 15min | Obrigatório | Admin + super_admin |

**Preview ao vivo:** cor/logo atualizam no header imediatamente.

### 6.9 Páginas do Super Admin

#### Dashboard (`/super`)
**Componente:** `SuperAdminDashboard.tsx` | **Roles:** super_admin

- **Tema:** Layer 1 (neutro BatePontosApp, sem logo de empresa)
- Lista de empresas com cards:
  - Nome, slug, status (ativo/inativo), logo, cor
  - Total de colaboradores + total de admins
  - Botão "Nova Empresa"
  - Clique no card → `/super/empresas/:id`
- Filtro por empresas ativas/inativas
- Dashboard financeiro (MRR, churn, trials)

#### Nova Empresa (`/super/empresas/nova`)
**Componente:** `SuperAdminEmpresaForm.tsx` | **Roles:** super_admin

**Formulário em etapas:**

| Seção | Campos |
|---|---|
| Dados | Nome, Slug (gerado automático do nome) |
| Admin Inicial | Nome, Email, CPF, Senha |
| Marca | Logo (upload/URL), Cor Primária |
| Jornada | Carga Horária Diária, Tempo Máx. Almoço |

**Validações:** slug único, email único, CPF válido, criação em transação atômica.

#### Detalhe da Empresa (`/super/empresas/:id`)
**Componente:** `SuperAdminEmpresaDetail.tsx` | **Roles:** super_admin

**Seções:**
1. **Dados:** nome, slug, status (editar PATCH)
2. **Configurações:** carga horária, almoço, cor, logo
3. **Administradores:** lista + criar/editar/desativar admins
4. **Danger Zone:**
   - Desativar empresa (soft: ativo=false)
   - Reativar empresa
   - Excluir permanentemente (hard delete + cascade, DUPLA confirmação)

### 6.10 Páginas de Assinatura e Financeiro

#### Subscription (`/assinatura`)
**Componente:** `SubscriptionPage.tsx` | **Roles:** administrador

| Status Stripe | Label | Cor |
|---|---|---|
| trialing | Trial (15 dias grátis) | Âmbar |
| active | Ativa | Verde |
| past_due | Pagamento pendente | Vermelho |
| canceled | Cancelada | Cinza |
| incomplete / incomplete_expired | Incompleta / Expirada | Âmbar / Vermelho |
| unpaid | Não paga | Vermelho |
| none | Sem assinatura | Cinza |

**Ações:** Cancelar (confirmação), Reativar, Portal Stripe.

#### Financial Dashboard (`/super/financeiro`)
**Componente:** `FinancialDashboardPage.tsx` | **Roles:** super_admin

**Métricas:**
- MRR (Monthly Recurring Revenue)
- Churn rate
- Trials ativos/expirados
- Total de empresas cadastradas
- Assinaturas ativas vs canceladas

### 6.11 Módulo Pedagógico

#### Cursos (`/admin/cursos`)
**Componente:** `CursosPage.tsx` | **Roles:** administrador, super_admin

- CRUD completo de cursos
- Lista apenas cursos da empresa (ou todos se super_admin)
- Clique no curso → `/admin/cursos/:id` (aulas do curso)
- Desativar curso → some da lista ativa

#### Aulas (`/admin/cursos/:id`)
**Componente:** `AulasPage.tsx` | **Roles:** administrador, super_admin

- Lista de aulas do curso ordenadas por número
- CRUD completo de aulas
- Isolamento por empresa

#### Turmas (`/admin/turmas`)
**Componente:** `TurmasPage.tsx` | **Roles:** administrador, super_admin

**Campos:** Nome, Curso (select), Professor (select), Dia (0=Dom,6=Sáb), Horário Início, Horário Fim
- Selects filtrados por empresa
- Dia 0 = Domingo no UI

#### Cargos (`/admin/cargos`)
**Componente:** `CargosPage.tsx` | **Roles:** administrador, super_admin

- CRUD completo de cargos
- Cargos protegidos (`isProtegido=true`) → editar/excluir bloqueados

---

## 7. Sistema de Tematização (3 Capas CSS)

### 7.1 Arquitetura

```
Layer 1 — Default (global.css :root)
  ├── Cor: #a6d63d (verde BatePontosApp)
  ├── Ativação: sempre — fallback global
  └── Fonte: frontend/src/global.css @theme

Layer 2 — LoginPage (forced override)
  ├── Cor: #a6d63d (mesma do default, forçada explicitamente)
  ├── Ativação: useEffect na montagem da LoginPage
  ├── resetPalette() + setProperty explícito
  └── Remove qualquer --logo-url de empresa anterior

Layer 3 — Empresa (pós-auth)
  ├── Cor: corPrimária da empresa
  ├── Ativação: loadEmpresaBranding() → applyPalette()
  ├── Apenas para admin/colaborador (NUNCA super_admin)
  └── Logo via --logo-url (removida no logout/login)
```

### 7.2 Estados da Máquina de Tematização

| Estado | Usuário | Tema | Logo |
|---|---|---|---|
| Login | Ninguém | #a6d63d (Layer 2) | ❌ Não |
| Dashboard Admin | admin | Cor da empresa (Layer 3) | ✅ Sim |
| Dashboard Colab | colaborador | Cor da empresa (Layer 3) | ✅ Sim |
| Super Admin | super_admin | #a6d63d (Layer 1) | ❌ Não |
| Logout | — | #a6d63d (Layer 1) | ❌ Não |

### 7.3 CSS Variables Gerenciadas

```css
--color-primary           /* #a6d63d ou cor da empresa */
--color-primary-rgb       /* 166, 214, 61 */
--color-primary-bg        /* fundo com opacidade */
--color-primary-hover     /* hover */
--color-primary-ring      /* foco */
--color-primary-text      /* branco ou preto (segundo luminosidade) */
--color-primary-border    /* bordas */
--logo-url                /* URL da logo (removida no login/logout) */
```

---

## 8. Regras de Negócio Críticas

### RN-01: Sequência Obrigatória do Ponto
- **Ordem:** `hora_entrada` → `saida_almoco` → `retorno_almoco` → `hora_saida`
- Não é possível registrar etapa sem a anterior → 400
- **Sábado:** apenas `hora_entrada` + `hora_saida`
- **Domingo:** zero registros → 400

### RN-02: Um Registro por Usuário por Dia
- Índice único: `UNIQUE(usuario_id, data_registro)`
- Segundo POST no mesmo dia → 400

### RN-03: Isolamento por Empresa — CRÍTICO
- Nenhum usuário de empresa A pode ver dados de empresa B
- `empresaId` injetado pelo middleware em TODAS as queries
- Super Admin é a única exceção (acesso global, empresaId=null)

### RN-04: Timezone Brasil
- Todos registros usam `America/Sao_Paulo` (GMT-3)
- Horário do servidor é confiável, não do cliente
- Relógio no dashboard reflete BRT

### RN-05: Auditoria Imutável
- Toda edição cria entrada em `tb_historico_edicoes`
- Snapshot completo antes + depois (JSON)
- Justificativa mínima: 10 caracteres (requisito legal CLT/LGPD)

### RN-06: Soft Delete vs Hard Delete
- **Usuários:** soft (`deletedAt` + `ativo=false`)
- **Empresas:** soft padrão (`ativo=false`), hard via `/permanente` (cascade total com DUPLA confirmação)

### RN-07: Rotação de Tokens JWT
- Access Token: 15 min (localStorage)
- Refresh Token: 7 dias, rotação automática (cada uso gera novo par)
- 401 → interceptor Axios faz refresh → se falhar → logout automático

### RN-08: Branding Dinâmico
- Admin/colaborador → cor primária + logo da empresa (Layer 3)
- Super Admin → sempre #a6d63d independente da empresa (Layer 1)
- Login → sempre neutro BatePontosApp (Layer 2)

### RN-09: Trocar Senha no Primeiro Acesso
- Criado pelo admin → `trocarSenha=true`
- DEVE ir para `/trocar-senha` antes do dashboard
- Protegido no AuthContext (login) + ProtectedRoute (navegação)
- Após trocar → `trocarSenha=false`

### RN-10: Cargos Protegidos
- `isProtegido=true` → não edita, não exclui
- Tentativa → 400 ou 403

### RN-11: Admin Não Edita Nome da Empresa
- `PATCH /api/admin/empresa` rejeita `nome` se não for super_admin
- Zod schema sem campo `nome` para admin empresa
- Se admin força `nome` no body → 403 Forbidden

### RN-12: Empresa_id Nullable para Super Admin
- `empresa_id = NULL` em `tb_usuarios` para super_admin
- `empresaId = null` no JWT = acesso irrestrito nos controllers
- RLS trata via `fn_usuario_eh_super_admin()` = bypass

### RN-13: Cálculo de Status do Ponto
- `calcularTotaisERegistro(registro, dow)` recalcula:
  - `status`: completo, incompleto, irregular
  - `totalTrabalhado`: minutos trabalhados no dia
  - `tempoAlmoco`: minutos de almoço
- Recalculado em: marcarPonto, editarPonto, obterEspelho

### RN-14: Preencher Faltantes
- Apenas meses PASSADOS (não permite mês atual nem futuro)
- Admin pode preencher faltantes de colaboradores da empresa
- Cria registros com status "incompleto" para dias sem marcação

---

## 9. API — Endpoints Completos

### 9.1 Autenticação

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| POST | `/api/auth/login` | Público | — | Login com email+senha |
| POST | `/api/auth/logout` | Token | todos | Invalida refresh token |
| POST | `/api/auth/refresh` | — | — | Renova access token (body: refreshToken) |
| PATCH | `/api/auth/password` | Token | todos | Troca a própria senha |
| POST | `/api/auth/admin/reset-password/:userId` | Token | admin, super_admin | Admin reseta senha de usuário |

### 9.2 Ponto

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| POST | `/api/ponto/marcar` | Token | todos | Próxima marcação sequencial |
| POST | `/api/ponto/adicionar-dia` | Token | colaborador | Dia faltante (mês atual) |
| GET | `/api/ponto/hoje` | Token | todos | Registro de hoje |
| GET | `/api/ponto/espelho?mes=&ano=` | Token | todos | Espelho mensal |
| GET | `/api/ponto/exportar?mes=&ano=` | Token | todos | JSON do espelho |
| GET | `/api/ponto/exportar-excel?mes=&ano=` | Token | todos | Download .xlsx |
| PATCH | `/api/ponto/editar/:id` | Token | owner/admin | Editar com auditoria |

### 9.3 Admin (Gestão da Empresa)

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| GET | `/api/admin/relatorio/geral?mes=&ano=` | Token | admin, super_admin | Resumo mensal da empresa |
| GET | `/api/admin/relatorio/detalhado?userId=&mes=&ano=` | Token | admin, super_admin | Detalhe colaborador |
| GET | `/api/admin/relatorio/exportar-excel?userId=` | Token | admin, super_admin | Excel colaborador |
| POST | `/api/admin/relatorio/preencher-faltantes` | Token | admin, super_admin | Criar dias faltantes |
| GET | `/api/admin/usuarios` | Token | admin, super_admin | Listar usuários |
| POST | `/api/admin/usuarios` | Token | admin, super_admin | Criar usuário |
| PATCH | `/api/admin/usuarios/:id` | Token | admin, super_admin | Editar usuário |
| DELETE | `/api/admin/usuarios/:id` | Token | admin, super_admin | Desativar (soft) |
| GET | `/api/admin/empresa` | Token | admin, super_admin | Ver config da empresa |
| PATCH | `/api/admin/empresa` | Token | admin, super_admin | Atualizar config (restrições) |
| GET | `/api/admin/dashboard` | Token | admin, super_admin | KPIs do dashboard |

### 9.4 Pedagógico

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| GET | `/api/admin/cursos` | Token | admin, super_admin | Listar cursos |
| POST | `/api/admin/cursos` | Token | admin, super_admin | Criar curso |
| GET | `/api/admin/cursos/:id` | Token | admin, super_admin | Detalhe curso |
| PATCH | `/api/admin/cursos/:id` | Token | admin, super_admin | Editar curso |
| DELETE | `/api/admin/cursos/:id` | Token | admin, super_admin | Desativar curso |
| GET | `/api/admin/cursos/:id/aulas` | Token | admin, super_admin | Listar aulas do curso |
| POST | `/api/admin/cursos/:id/aulas` | Token | admin, super_admin | Criar aula |
| GET | `/api/admin/turmas` | Token | admin, super_admin | Listar turmas |
| POST | `/api/admin/turmas` | Token | admin, super_admin | Criar turma |
| PATCH | `/api/admin/turmas/:id` | Token | admin, super_admin | Editar turma |
| DELETE | `/api/admin/turmas/:id` | Token | admin, super_admin | Desativar turma |
| GET | `/api/admin/cargos` | Token | admin, super_admin | Listar cargos |
| POST | `/api/admin/cargos` | Token | admin, super_admin | Criar cargo |
| PATCH | `/api/admin/cargos/:id` | Token | admin, super_admin | Editar cargo |
| DELETE | `/api/admin/cargos/:id` | Token | admin, super_admin | Excluir cargo |

### 9.5 Super Admin (Gestão Global)

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| GET | `/api/super/empresas?ativo=` | Token | super_admin | Listar todas as empresas |
| POST | `/api/super/empresas` | Token | super_admin | Criar empresa + admin (transação) |
| GET | `/api/super/empresas/:id` | Token | super_admin | Detalhe da empresa |
| PATCH | `/api/super/empresas/:id` | Token | super_admin | Atualizar dados (nome, slug, ativo) |
| DELETE | `/api/super/empresas/:id` | Token | super_admin | Desativar (soft) |
| DELETE | `/api/super/empresas/:id/permanente` | Token | super_admin | Excluir permanente (cascade) |
| GET | `/api/super/empresas/:id/admins` | Token | super_admin | Listar admins da empresa |
| POST | `/api/super/empresas/:id/admins` | Token | super_admin | Criar admin na empresa |
| PATCH | `/api/super/empresas/:id/admins/:userId` | Token | super_admin | Editar admin |
| DELETE | `/api/super/empresas/:id/admins/:userId` | Token | super_admin | Desativar admin |
| GET | `/api/super/financeiro` | Token | super_admin | Dashboard financeiro Stripe |

### 9.6 Stripe

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| GET | `/api/stripe/status` | Token | admin | Status da assinatura |
| POST | `/api/stripe/cancel` | Token | admin | Cancelar assinatura |
| POST | `/api/stripe/reactivate` | Token | admin | Reativar assinatura |
| POST | `/api/stripe/portal` | Token | admin | Stripe Customer Portal |
| POST | `/api/stripe/webhook` | Público | — | Webhook Stripe (eventos) |

### 9.7 Endpoints Especiais

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| GET | `/api/empresa/config?slug=` | Público | Branding público (integrações externas) |
| GET | `/health` | Público | Health check: `{ status: "ok", timestamp, env }` |

### 9.8 Formato de Respostas

**Sucesso:**
```json
{ "sucesso": true, "dados": { ... } }
```

**Erro:**
```json
{
  "sucesso": false,
  "codigo": "VALIDATION_ERROR | NOT_FOUND | UNAUTHORIZED | FORBIDDEN | CONFLICT | INTERNAL_ERROR | RATE_LIMIT",
  "mensagem": "Descrição do erro em português.",
  "detalhes": {} // Apenas para VALIDATION_ERROR (Zod)
}
```

---

## 10. Modelo de Dados

### 10.1 Principais Entidades

| Tabela | Descrição | Chave |
|---|---|---|
| `tb_empresas` | Empresas cadastradas (multi-tenancy) | `id` UUID |
| `tb_configuracoes_empresa` | Config (carga horária, almoço, fuso) | `empresa_id` FK |
| `tb_usuarios` | Todos os usuários (super_admin, admin, colaborador) | `id` UUID, `empresa_id` FK (nullable) |
| `tb_registros_ponto` | Registros diários de ponto | `id` UUID, `usuario_id` FK |
| `tb_historico_edicoes` | Auditoria de edições | `id` UUID, `registro_ponto_id` FK |
| `tb_sessoes` | Refresh tokens (rotação) | `id` UUID, `usuario_id` FK |
| `tb_cursos` | Cursos (módulo pedagógico) | `id` UUID, `empresa_id` FK |
| `tb_aulas` | Aulas vinculadas a cursos | `id` UUID, `curso_id` FK |
| `tb_turmas` | Turmas (curso + professor + horário) | `id` UUID, `empresa_id` FK |
| `tb_cargos` | Cargos (isProtegido) | `id` UUID, `empresa_id` FK |
| `tb_assinaturas` | Assinaturas Stripe | `id` UUID, `empresa_id` FK |

### 10.2 Relacionamentos Chave

```mermaid
erDiagram
    tb_empresas ||--o{ tb_usuarios : "empresa"
    tb_empresas ||--o{ tb_cursos : "empresa"
    tb_empresas ||--o{ tb_turmas : "empresa"
    tb_empresas ||--o{ tb_cargos : "empresa"
    tb_empresas ||--|| tb_configuracoes_empresa : "config"
    tb_empresas ||--o{ tb_assinaturas : "assinatura"
    tb_usuarios ||--o{ tb_registros_ponto : "registros"
    tb_usuarios ||--o{ tb_sessoes : "sessoes"
    tb_registros_ponto ||--o{ tb_historico_edicoes : "edicoes"
    tb_cursos ||--o{ tb_aulas : "aulas"
```

### 10.3 Índices Únicos

```sql
UNIQUE(usuario_id, data_registro)        -- Um ponto por dia
UNIQUE(email) WHERE deletedAt IS NULL    -- Email único ativo
UNIQUE(slug)                             -- Slug de empresa único
UNIQUE(cpf) WHERE deletedAt IS NULL      -- CPF único ativo
```

---

## 11. Segurança

### 11.1 Autenticação e Autorização

| Cenário | Resultado |
|---|---|
| Rota protegida sem token | 401 Unauthorized |
| Rota admin com token de colaborador | 403 Forbidden |
| Rota super_admin com token de admin | 403 Forbidden |
| Token expirado (15 min) | 401 → refresh automático (Axios interceptor) |
| Refresh expirado | 401 → logout automático → /login |
| Dados de outra empresa | 403 ou resultado vazio |
| Admin empresa acessa /api/super/* | 403 Forbidden |

### 11.2 Rate Limiting

| Limite | Configuração |
|---|---|
| Global | 200 req / 15 min / IP |
| Login | 10 tentativas / 15 min / IP |

### 11.3 Headers de Segurança

```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000
Content-Security-Policy: ...
Referrer-Policy: strict-origin-when-cross-origin
```

### 11.4 Defesa em Profundidade

```
Cliente HTTP → Express (helmet + cors + rate-limit)
    ↓
Middlewares (autenticar → exigirAdmin/exigirSuperAdmin)
    ↓ JWT com empresa_id
Controllers (filtro por empresa_id no Prisma where)
    ↓
PostgreSQL RLS (safety net para SQL direto)
    ↓ fn_usuario_empresa_id() + fn_usuario_eh_super_admin()
```

### 11.5 Middleware: Cadeia de Autorização

```typescript
// autenticar(req, res, next) — extrai JWT, seta req.usuario
// exigirAdmin(req, res, next) — permite admin + super_admin
// exigirSuperAdmin(req, res, next) — permite APENAS super_admin
```

### 11.6 Políticas de Senha

- Mínimo 8 caracteres
- Pelo menos 1 letra maiúscula
- Pelo menos 1 número
- Bcrypt cost 12
- `senhaHash` NUNCA em respostas da API

---

## 12. Pagamentos (Stripe)

### 12.1 Fluxo de Assinatura

1. Super Admin cria empresa → trial de 15 dias automático (sem checkout)
2. Admin vê status em `/assinatura`:
   - **trialing:** badge âmbar + dias restantes
   - **active:** badge verde
   - **past_due:** badge vermelho + alerta
   - **canceled:** badge cinza
3. Admin pode:
   - Cancelar (com confirmação)
   - Reativar (se cancelada e dentro do período)
   - Acessar Portal Stripe (gerenciar cartão, faturas)

### 12.2 Webhooks Stripe

| Evento | Ação |
|---|---|
| `customer.subscription.updated` | Atualizar status em tb_assinaturas |
| `customer.subscription.deleted` | Marcar como canceled |
| `invoice.payment_succeeded` | Manter active |
| `invoice.payment_failed` | Marcar como past_due |

### 12.3 Dashboard Financeiro (Super Admin)

- MRR: receita recorrente mensal (soma de assinaturas ativas)
- Churn rate: canceladas / total no período
- Trials ativos: empresas em trial com mais de N dias
- Trials expirados: empresas em trial há mais de 15 dias
- Total de empresas: ativas + inativas
- Assinaturas ativas vs canceladas (gráfico)

---

## 13. Módulo Pedagógico

### 13.1 Cursos

- CRUD completo por empresa
- Campos: nome, descrição, ativo
- Cada curso contém N aulas (ordenadas por número)
- Aulas: título, número, descrição, conteúdo (texto)
- Isolamento completo por empresa

### 13.2 Turmas

- CRUD completo por empresa
- Campos: nome, curso (FK), professor (FK para usuário), dia da semana, horário início, horário fim
- Selects de curso e professor filtrados pela empresa
- Dia da semana: 0=Domingo a 6=Sábado

### 13.3 Cargos

- CRUD completo por empresa
- Cargos protegidos (`isProtegido=true`) não podem ser editados nem excluídos
- Tentativa de editar/excluir cargo protegido → 400 ou 403

### 13.4 Integração com Ponto

- Professores (colaboradores com cargo vinculado) marcam ponto normalmente
- Turmas e cursos são dados complementares para relatórios administrativos
- Futuro: relatório de horas por curso/turma

---

## 14. Funcionalidades Planejadas (Próximas Versões)

### 14.1 Curto Prazo

| Funcionalidade | Prioridade | Descrição |
|---|---|---|
| Tolerância configurável entrada/saída | Alta | Minutos de tolerância antes de considerar atraso |
| Intervalo mínimo de almoço | Alta | Tempo mínimo entre saída_almoco e retorno_almoco |
| Notificações por email/WhatsApp | Média | Lembrete de marcar ponto, alerta de inconsistência |
| Relatório de horas por curso/turma | Média | Integração módulo pedagógico + ponto |
| Notificações via Evolution API | Média | Integração com WhatsApp Business |

### 14.2 Médio Prazo

| Funcionalidade | Prioridade | Descrição |
|---|---|---|
| Upload de logo para storage externo (S3/Cloudinary) | Média | Em vez de base64 no banco |
| CI/CD GitHub Actions completo | Média | Pipeline de teste + deploy automático |
| Testes de integração API | Média | Suíte de testes automatizados |
| Testes E2E (Playwright) | Média | Testes de interface completos |
| Relatórios avançados com gráficos | Baixa | Dashboard com gráficos de horas, atrasos, etc. |
| Exportar relatórios em PDF | Baixa | Espelho de ponto em PDF |

### 14.3 Longo Prazo

| Funcionalidade | Prioridade | Descrição |
|---|---|---|
| Multi-tenant auto-provisioning (signup flow) | Baixa | Empresas se cadastram sozinhas |
| Landing pages personalizadas por empresa | Baixa | Página de login com branding se passar slug |
| Editor de CSS avançado para tema | Baixa | Customização visual completa |
| Aplicativo mobile (React Native) | Baixa | Marcação de ponto pelo celular |
| Geofencing (marcação por localização) | Baixa | Validar presença física |
| Biometria (digital/facial) | Baixa | Autenticação biométrica |
| Ponto por QR Code | Baixa | Marcação via leitura de QR Code |

---

## 15. Edge Cases

### 15.1 Ponto

| Cenário | Esperado |
|---|---|
| Marcar às 23:59 e às 00:01 | Registros em dias diferentes |
| Marcar em fuso diferente | Servidor usa BRT (confiável) |
| Marcar em domingo | 400 — proibido |
| Tentar marcar após dia completo | 400 |
| Editar zerando (null) hora de entrada | Permite (limpa a marcação) |
| Preencher faltantes mês atual | 400 — apenas meses passados |
| Preencher faltantes mês futuro | 400 — apenas meses passados |
| Adicionar dia já existente | 400 — já existe |
| Adicionar domingo | 400 — proibido |
| Adicionar dia mês passado | 400 — apenas mês atual |

### 15.2 Upload de Logo

| Cenário | Esperado |
|---|---|
| Logo > 2MB | Erro de tamanho ANTES de enviar |
| Formato .pdf | Erro de formato |
| URL quebrada | Imagem não carrega, sem crash |
| Logo base64 válida | Armazenada e exibida |
| Sem logo | Inicial do nome como fallback |

### 15.3 Multi-tenancy

| Cenário | Esperado |
|---|---|
| Admin Empresa A ver dados da Empresa B | 403 ou lista vazia |
| Colaborador acessar /api/admin/usuarios | 403 Forbidden |
| Super Admin ver dados de qualquer empresa | Acesso total |
| Usuário de empresa inativa fazer login | 401 — empresa inativa |
| Super admin acessar /api/admin/empresa | 404 (empresaId=null, sem empresa vinculada) |

### 15.4 Sessões e Tokens

| Cenário | Esperado |
|---|---|
| Mesmo usuário em 2 dispositivos | Ambas sessões válidas |
| Logout em 1 dispositivo | Token daquele revogado |
| Refresh token usado 2x (replay) | Segundo uso rejeitado (rotação) |
| Access token expirado | Interceptor Axios renova automaticamente |
| Ambos tokens expirados | Logout automático → /login |
| TrocarSenha=true + refresh token | Redireciona para /trocar-senha |

### 15.5 Tematização

| Cenário | Esperado |
|---|---|
| Login após logout de empresa com cor azul | Tema volta a #a6d63d (sem resíduo) |
| Navegar para /login enquanto logado | Tema reseta para neutro |
| Super admin logado, admin abre outro login | Temas independentes (cada sessão) |
| applyPalette() falha | Fallback para Layer 1 (#a6d63d) |
| Empresa sem corPrimária | Usa #a6d63d default |

### 15.6 Validações de Campos

| Campo | Casos |
|---|---|
| CPF | 10 dígitos, 12 dígitos, letras, duplicado, dígitos verificadores inválidos |
| Email | Formato inválido, duplicado, sem @ |
| Slug | Caracteres especiais, espaços, duplicado |
| Justificativa | 9 chars (< min), 10 chars (= min), vazia |
| Cor primária | Hex inválido (#GGGGGG), formato errado |
| Carga horária | < 2h, > 10h, não múltiplo de 30 |

---

## 16. Bugs Conhecidos e Limitações

### 16.1 Bugs Resolvidos

| ID | Severidade | Descrição | Correção |
|---|---|---|---|
| QA-001 | Média | Login sem validação min 6 chars no frontend | Schema Zod atualizado |
| QA-002 | Alta | trocarSenha não redirecionava antes do dashboard | AuthContext + ProtectedRoute guards |
| QA-004 | Média | KPIs do dashboard admin com contagens incorretas | Queries separadas por tipo de usuário |
| QA-005 | Média | Branding não aplicado no login/logout | resetPalette + forceBatePontosDefaults |
| QA-006 | Alta | Status de sábado não calculado corretamente | calcularTotaisERegistro implementado |
| BUG-001 | Média | CPF sem validação de dígitos verificadores | Validator frontend + backend (Zod refine) |
| QA-003 | Baixa | Erros de formulário não limpos após correção | onChange validation mode |

### 16.2 Limitações Conhecidas

| Funcionalidade | Status | Observação |
|---|---|---|
| Tolerância configurável entrada/saída | Não implementada | Documentada na UI sem campos no banco |
| Intervalo mínimo de almoço | Não implementada | Apenas tempo máximo |
| CI/CD GitHub Actions | Pendente | `.github/workflows/` vazio |
| Testes de integração API | Planejado | Apenas 14 testes básicos |
| Testes E2E (Playwright) | Planejado | Não implementado |
| RLS com Prisma queries | Limitado | Prisma usa connection pooling; session vars não persistem. RLS é safety net para SQL direto |

---

## 17. Glossário

| Termo | Definição |
|---|---|
| **Ponto** | Registro de horário de trabalho |
| **Espelho de Ponto** | Visão consolidada mensal dos registros |
| **Marcação** | Ato de registrar horário (entrada, almoço, retorno, saída) |
| **Multi-tenancy** | Múltiplas empresas no mesmo sistema com isolamento de dados |
| **Soft Delete** | Exclusão lógica — registro inativo, dados preservados |
| **Hard Delete** | Exclusão física — dados removidos permanentemente (cascade) |
| **Branding Dinâmico** | Cores e logo por empresa aplicados em runtime (3 camadas CSS) |
| **Layer 1/2/3** | Camadas de tematização: default / login neutro / empresa pós-auth |
| **Slug** | Identificador único URL-friendly (ex: `jumper-escola`) |
| **Access Token** | JWT de 15min para autenticar requisições |
| **Refresh Token** | JWT de 7 dias para renovar o access token (com rotação) |
| **Rotação de Token** | Cada uso do refresh gera novo par de tokens (replay protection) |
| **CLT** | Consolidação das Leis do Trabalho (legislação trabalhista BR) |
| **LGPD** | Lei Geral de Proteção de Dados (privacidade BR) |
| **Cargo Protegido** | Cargo que não pode ser editado nem excluído |
| **trocarSenha** | Flag que força troca de senha no próximo login |
| **BRT** | Brasilia Time — fuso horário padrão (GMT-3) |
| **MRR** | Monthly Recurring Revenue — receita recorrente mensal |
| **Trial** | Período gratuito de 15 dias para testar a plataforma |
| **Stripe** | Gateway de pagamento para assinaturas |
| **Prisma** | ORM usado para acesso ao PostgreSQL |
| **JWT** | JSON Web Token — autenticação stateless |
| **RLS** | Row-Level Security — segurança em nível de linha no PostgreSQL |
| **CRUD** | Create, Read, Update, Delete |
| **Rate Limit** | Limite de requisições por tempo por IP |
| **Cascade** | Ao remover registro pai, filhos são removidos automaticamente |
| **applyPalette()** | Função que aplica cores da empresa como CSS variables |
| **resetPalette()** | Função que remove CSS variables inline (volta ao default) |
| **Zod** | Biblioteca de validação de schemas (TypeScript-first) |
| **React Hook Form** | Biblioteca de formulários performáticos para React |
| **ExigirSuperAdmin** | Middleware que permite apenas super_admin |
| **ExigirAdmin** | Middleware que permite admin + super_admin |

---

*Documento gerado em 2026-07-29 a partir de: código-fonte completo, openspec SDD (config.yaml, propose, design, tasks), docs/ e testes de regressão. Contém 100% das funcionalidades implementadas e planejadas.*
