# PRODUCT.md — Bate Pontos Padrão
## Documento de Produto para QA Tester

> **Propósito:** Guia completo para revisão de qualidade (QA) do sistema **Bate Pontos Padrão**.
> Um tester júnior competente deve ser capaz de realizar uma revisão completa usando este documento.
>
> **Versão:** 1.0.0 | **Commit revisado:** `8951c57` | **Data:** 2026-07-25
> **Origem:** Nasceu do projeto **BatePontos** (Jumper Escola) e evoluiu para SaaS multi-empresa com Stripe.

---

## Índice

1. [Visão Geral do Produto](#1-visão-geral-do-produto)
2. [Usuários e Papéis](#2-usuários-e-papéis)
3. [Módulos do Sistema](#3-módulos-do-sistema)
4. [Fluxos Principais](#4-fluxos-principais)
5. [Telas e Funcionalidades Detalhadas](#5-telas-e-funcionalidades-detalhadas)
6. [Regras de Negócio Críticas](#6-regras-de-negócio-críticas)
7. [API — Endpoints](#7-api--endpoints)
8. [Segurança](#8-segurança)
9. [Edge Cases](#9-edge-cases)
10. [Checklist de Regressão](#10-checklist-de-regressão)
11. [Setup do Ambiente de Testes](#11-setup-do-ambiente-de-testes)
12. [Dados de Teste](#12-dados-de-teste)
13. [Bugs Conhecidos e Limitações](#13-bugs-conhecidos-e-limitações)
14. [Glossário](#14-glossário)

---

## 1. Visão Geral do Produto

### O que é
**Bate Pontos Padrão** é um sistema web completo de controle de ponto eletrônico. Desenvolvido para:

- **Escolas e instituições de ensino** — professores, turmas, cursos, aulas
- **Empresas de médio/grande porte** — múltiplas filiais, cargos, jornadas flexíveis
- **Escritórios de contabilidade/RH** — auditar e exportar espelhos de ponto

### Diferenças em relação ao BatePontos original

| Característica | BatePontos (original) | BatePontosPadrao (atual) |
|---|---|---|
| Empresas | 1 empresa fixa | Multi-empresa (multi-tenancy) |
| Módulo pedagógico | Não | Sim (Cursos, Turmas, Aulas) |
| Super Admin | Não | Sim (plataforma) |
| Monetização | Não | Stripe (trial 15 dias + assinatura) |
| Branding | Fixo | Dinâmico por empresa |

### Stack Tecnológico

| Camada | Tecnologia |
|---|---|
| **Frontend** | React 19 + TypeScript + Vite 8 + Tailwind CSS 4 |
| **Backend** | Node.js 20 + Express 4 + TypeScript |
| **Banco de dados** | PostgreSQL 15 + Prisma ORM 5 |
| **Auth** | JWT (Access 15min + Refresh 7 dias com rotação) |
| **Deploy** | Netlify (Frontend) + Render/Ubuntu+Nginx+PM2 (Backend) |
| **Pagamentos** | Stripe (assinaturas, trial de 15 dias) |

---

## 2. Usuários e Papéis

### 2.1 Super Admin (`super_admin`)
- **Quem é:** Administrador da plataforma
- **Acesso:** Global — todas as empresas. `empresaId = NULL` no banco.
- **Pode:** Criar/editar/excluir empresas (cascade), gerir admins, ver dashboard financeiro Stripe
- **Rotas:** `/super/*`

### 2.2 Administrador (`administrador`)
- **Quem é:** Gerente/diretor da empresa cliente
- **Acesso:** Restrito à própria empresa
- **Pode:** CRUD colaboradores, relatórios de ponto, config empresa, módulo pedagógico, exportar Excel
- **Rotas:** `/admin/*`

### 2.3 Colaborador (`colaborador`)
- **Quem é:** Funcionário/professor
- **Acesso:** Apenas próprio usuário
- **Pode:** Marcar ponto, ver espelho, adicionar dias faltantes (mês atual), editar próprios registros, trocar senha
- **Rotas:** `/dashboard`, `/espelho`, `/trocar-senha`

### 2.4 Matriz de Permissões

| Endpoint | Colaborador | Administrador | Super Admin |
|---|:---:|:---:|:---:|
| `POST /auth/login` | ✅ | ✅ | ✅ |
| `POST /ponto/marcar` | ✅ | ✅ | ✅ |
| `GET /ponto/espelho` | Próprio | Próprio | ✅ todos |
| `PATCH /ponto/editar/:id` | Próprio | Da empresa | ✅ todos |
| `GET /admin/*` | ❌ | ✅ | ✅ |
| `GET /super/*` | ❌ | ❌ | ✅ |
| `PATCH /admin/empresa` (nome) | ❌ | ❌ | ✅ |

---

## 3. Módulos do Sistema

```
BATE PONTOS PADRÃO
├── Auth (JWT)        — Login, Refresh, Logout, Troca de senha
├── Ponto             — 4 marcações, Espelho, Exportar, Editar, Auditoria
├── Admin             — Usuários, Relatórios, Preencher faltantes
├── Empresa           — Branding dinâmico, Config de jornada
├── Pedagógico        — Cursos, Turmas, Aulas, Cargos, Professores
├── Super Admin       — Empresas, Admins, Danger Zone
└── Pagamentos        — Stripe: trial, assinatura, dashboard financeiro
```

---

## 4. Fluxos Principais

### 4.1 Fluxo de Login

```
[Usuário acessa /login]
    ↓ Preenche email + senha
    ↓ Backend valida credenciais
    ├── ERRO: credenciais inválidas → mensagem de erro
    ├── ERRO: conta inativa → mensagem "usuário inativo"
    └── OK: retorna accessToken + refreshToken + dados
            ↓ Frontend salva tokens no localStorage
            ↓ AuthContext detecta role
            ├── colaborador → /dashboard
            ├── administrador → /admin (com branding da empresa)
            └── super_admin → /super (branding padrão #a6d63d)
```

> **ATENÇÃO:** Se `trocarSenha = true`, redirecionar para `/trocar-senha` ANTES do dashboard.

---

### 4.2 Fluxo de Marcação de Ponto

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
```

---

### 4.3 Fluxo de Edição de Ponto

```
[Usuário acessa /espelho]
    ↓ Clica em registro para editar
    ↓ Preenche justificativa (min 10 chars)
    ↓ Preenche horários (HH:mm)
    ↓ Salva
    ├── ERRO: horários fora de sequência → validação
    ├── ERRO: justificativa < 10 chars → validação
    └── OK: atualizado + entrada em tb_historico_edicoes
              ↓ Ícone "editado" aparece no espelho
              ↓ Histórico expansível na linha
```

---

### 4.4 Fluxo de Criação de Empresa (Super Admin)

```
[Super Admin acessa /super/empresas/nova]
    ↓ Formulário em 4 seções:
      1. Dados: nome (slug gerado automático)
      2. Admin Inicial: nome, email, CPF, senha
      3. Marca: logo (upload/URL) + cor primária
      4. Jornada: horas/dia + tempo de almoço
    ↓ Backend cria em TRANSAÇÃO ATÔMICA:
      → tb_empresas
      → tb_configuracoes_empresa
      → tb_usuarios (admin com trocarSenha=true)
    ↓ Redireciona para detalhe da empresa
```

---

### 4.5 Fluxo de Assinatura (Stripe)

```
[Empresa criada → trial de 15 dias automático]
    ↓ Admin acessa página de assinatura
    ↓ Visualiza: trialing | active | past_due | canceled | unpaid
    ↓ Ações: Cancelar (com confirmação) | Reativar | Portal Stripe
```

---

## 5. Telas e Funcionalidades Detalhadas

### 5.1 Login (`/login`)
Componente: `LoginPage.tsx` | Auth: Público

| Campo | Tipo | Validação | Obrigatório |
|---|---|---|---|
| Email | email | formato válido | ✅ |
| Senha | password | min 6 chars | ✅ |

**Comportamentos esperados:**
- Branding padrão (#a6d63d) sempre ao carregar
- Botão desabilitado durante loading
- Rate limit: 10 tentativas / 15 min / IP → 429
- Usuário já autenticado → redireciona para dashboard

**Verificar:**
- [ ] Login com cada role funciona e redireciona corretamente
- [ ] Senha errada → mensagem de erro
- [ ] Email inexistente → mensagem de erro
- [ ] Usuário inativo → bloqueado
- [ ] Campos validados antes de enviar

---

### 5.2 Dashboard Colaborador (`/dashboard`)
Componente: `DashboardColaborador.tsx` | Roles: colaborador, administrador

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

**Verificar:**
- [ ] Relógio atualiza a cada segundo (fuso BRT)
- [ ] Sequência correta seg-sex
- [ ] Sábado: apenas Entrada + Saída
- [ ] Domingo: zero interação
- [ ] Após marcar → card atualizado com horário
- [ ] Cor dos botões = cor primária da empresa

---

### 5.3 Espelho de Ponto (`/espelho`)
Componente: `EspelhoPage.tsx` | Roles: colaborador, administrador

**Status por dia:**
- 🟢 verde → completo | 🟡 amarelo → 1-2 faltas | 🔴 vermelho → 3+ faltas | ⬜ incompleto

**Regras de edição:**
- Sequência: Entrada < Saída Almoço < Retorno < Saída
- Justificativa: mínimo 10 caracteres
- Campo null → limpa a marcação

**Verificar:**
- [ ] Espelho do mês atual carrega ao abrir
- [ ] Navegação de meses carrega dados corretos
- [ ] Status de cada dia com cor correta
- [ ] Edição com justificativa válida → salva e mostra "editado"
- [ ] Edição sem justificativa (< 10 chars) → erro
- [ ] Horários fora de sequência → erro
- [ ] Adicionar dia → apenas mês atual, sem domingo
- [ ] Adicionar dia em meses passados → bloqueado
- [ ] Histórico mostra: editor, data, justificativa
- [ ] Exportar Excel → download com nome e período

---

### 5.4 Trocar Senha (`/trocar-senha`)
Componente: `TrocaSenhaPage.tsx` | Roles: todos

| Campo | Validação |
|---|---|
| Senha atual | Obrigatório |
| Nova senha | Mín 8 chars, 1 maiúscula, 1 número |
| Confirmar nova senha | Idêntica à nova |

**Verificar:**
- [ ] Nova senha < 8 chars → erro antes de enviar
- [ ] Sem maiúscula → erro antes de enviar
- [ ] Sem número → erro antes de enviar
- [ ] Confirmação diferente → erro antes de enviar
- [ ] Senha atual incorreta → erro do backend
- [ ] Troca bem-sucedida → tela de sucesso com ícone de escudo
- [ ] Medidor de força de senha visível

---

### 5.5 Dashboard Admin (`/admin`)
Componente: `DashboardAdmin.tsx` | Roles: administrador

**Elementos:** Cards KPI (colaboradores ativos, dias completos, irregulares),
ações rápidas (Gerir Equipe, Config Empresa), cards pedagógicos (Cursos, Turmas, Cargos),
tabela da equipe → clicar em linha abre relatório detalhado.

**Verificar:**
- [ ] KPIs refletem dados reais do mês atual
- [ ] Tabela lista apenas colaboradores da própria empresa
- [ ] Clique redireciona para relatório correto
- [ ] Links de ações rápidas funcionam

---

### 5.6 Gestão de Usuários (`/admin/usuarios`)
Componente: `GestaoUsuariosPage.tsx` | Roles: administrador

**Campos de criação:**

| Campo | Validação | Obrigatório |
|---|---|---|
| Nome Completo | min 3 chars | ✅ |
| CPF | 11 dígitos únicos | ✅ |
| Email | formato + único | ✅ |
| Perfil | colaborador ou administrador | ✅ |
| Senha Inicial | min 8 chars | ✅ |

> **BUG-001:** CPF sem validação de dígitos verificadores.

**Verificar:**
- [ ] Lista mostra apenas usuários da própria empresa
- [ ] Busca filtra por nome/email em tempo real
- [ ] CPF duplicado → erro
- [ ] Email duplicado → erro
- [ ] Usuário criado → badge "Troca de Senha"
- [ ] Reset senha → flag trocarSenha=true novamente
- [ ] Inativar → usuário sem login

---

### 5.7 Relatório Detalhado (`/admin/relatorio?userId=...`)
Componente: `RelatorioDetalhadoPage.tsx` | Roles: administrador

**Funcionalidades:** Visão mensal, navegação, status pills, histórico de edições,
"Preencher Faltantes" (apenas meses PASSADOS), exportar Excel.

**Verificar:**
- [ ] Dados corretos para o userId
- [ ] "Preencher Faltantes" mês atual → bloqueado com mensagem
- [ ] "Preencher Faltantes" mês passado → cria registros incompletos
- [ ] Histórico mostra: editor, data, justificativa
- [ ] Export Excel do colaborador específico funciona

---

### 5.8 Configurações da Empresa (`/admin/empresa/config`)
Componente: `EmpresaConfigPage.tsx` | Roles: administrador

| Campo | Tipo | Validação |
|---|---|---|
| Logo | Upload (JPEG/PNG/GIF/WebP/SVG, máx 2MB) ou URL | Opcional |
| Cor primária | Color picker + hex | Opcional |
| Carga horária diária | Slider 2h–10h, step 30min | Obrigatório |
| Tempo máx. de almoço | Slider 0–3h, step 15min | Obrigatório |

Somente leitura: Nome da empresa, Slug, Fuso horário, ID.

**Verificar:**
- [ ] Upload > 2MB → erro de tamanho
- [ ] Formato inválido → erro de formato
- [ ] Color picker e input hex sincronizados
- [ ] Preview ao vivo atualiza com cor/logo
- [ ] Salvar → branding aplicado sem reload
- [ ] Admin não consegue editar nome da empresa

---

### 5.9–5.12 Módulo Pedagógico

**Cursos (`/admin/cursos`):** CRUD cursos, clicar → `/admin/cursos/:id` (aulas)
- [ ] Lista apenas cursos da empresa | Criar → aparece | Desativar → some

**Aulas (`/admin/cursos/:id`):** Lista por número, CRUD
- [ ] Ordem por número | Excluir → removida | Isolamento por empresa

**Turmas (`/admin/turmas`):** Campos: Nome, Curso, Professor, Dia (0=Dom,6=Sáb), Horário Início, Horário Fim
- [ ] Selects mostram apenas dados da empresa | Dia 0 = Domingo no UI

**Cargos (`/admin/cargos`):** CRUD, cargos protegidos (isProtegido=true) bloqueados
- [ ] Criar cargo → aparece | Editar/excluir protegido → ação bloqueada

---

### 5.13 Super Admin Dashboard (`/super`)
Componente: `SuperAdminDashboard.tsx`

**Verificar:**
- [ ] Todas as empresas visíveis (ativas e inativas)
- [ ] Status "inativo" diferenciado visualmente
- [ ] Branding sempre padrão (#a6d63d), nunca de empresa

---

### 5.14 Nova Empresa (`/super/empresas/nova`)
Componente: `SuperAdminEmpresaForm.tsx`

Formulário em 4 seções: Dados, Admin Inicial, Marca, Jornada.

**Verificar:**
- [ ] Slug gerado automaticamente (slugify do nome)
- [ ] Preview ao vivo do cartão
- [ ] Email de admin existente → erro
- [ ] CPF de admin existente → erro
- [ ] Admin criado com trocarSenha=true
- [ ] Criação atômica: ou tudo ou nada

---

### 5.15 Detalhe da Empresa (`/super/empresas/:id`)
Componente: `SuperAdminEmpresaDetail.tsx`

**Danger Zone:**
- Desativar (soft: ativo=false)
- Reativar
- Excluir permanentemente (hard delete + cascade, DUPLA confirmação)

**Verificar:**
- [ ] Editar nome/slug → atualizado
- [ ] Excluir permanente requer 2 confirmações
- [ ] Após exclusão → empresa não aparece em nenhum lugar
- [ ] Desativar → dados preservados, empresa inativa
- [ ] Reativar → volta ao ativo
- [ ] Novo admin → trocarSenha=true

---

### 5.16–5.17 Páginas de Assinatura e Financeiro

**`SubscriptionPage.tsx`** (roles: administrador):
> Verificar se está no router (`App.tsx`).

| Status Stripe | Label | Cor |
|---|---|---|
| trialing | Trial (15 dias grátis) | Âmbar |
| active | Ativa | Verde |
| past_due | Pagamento pendente | Vermelho |
| canceled | Cancelada | Cinza |
| incomplete / incomplete_expired | Incompleta / Expirada | Âmbar / Vermelho |
| unpaid | Não paga | Vermelho |
| none | Sem assinatura | Cinza |

**`FinancialDashboardPage.tsx`** (roles: super_admin):
> Verificar se está no router. Métricas: MRR, churn, trials ativos/expirados, total empresas, assinaturas ativas.

---

## 6. Regras de Negócio Críticas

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
- Super Admin é a única exceção (acesso global)

### RN-04: Timezone Brasil
- Todos registros usam `America/Sao_Paulo` (GMT-3)
- Horário do servidor é confiável, não do cliente

### RN-05: Auditoria Imutável
- Toda edição cria entrada em `tb_historico_edicoes`
- Snapshot completo antes + depois (JSON)
- Justificativa mínima: 10 caracteres (requisito legal CLT/LGPD)

### RN-06: Soft Delete vs Hard Delete
- **Usuários:** soft (`deletedAt` + `ativo=false`)
- **Empresas:** soft padrão, hard via `/permanente` (cascade total)

### RN-07: Rotação de Tokens JWT
- Access Token: 15 min (localStorage)
- Refresh Token: 7 dias, rotação automática
- 401 → interceptor Axios faz refresh → se falhar → logout automático

### RN-08: Branding Dinâmico
- Admin/colaborador → cor primária + logo da empresa
- Super Admin → sempre #a6d63d independente da empresa

### RN-09: Trocar Senha no Primeiro Acesso
- Criado pelo admin → `trocarSenha=true`
- DEVE ir para `/trocar-senha` antes do dashboard
- Após trocar → `trocarSenha=false`

### RN-10: Cargos Protegidos
- `isProtegido=true` → não edita, não exclui
- Tentativa → 400 ou 403

---

## 7. API — Endpoints

### 7.1 Autenticação

| Método | Endpoint | Roles | Descrição |
|---|---|---|---|
| POST | `/api/auth/login` | Público | Login com email+senha |
| POST | `/api/auth/logout` | todos | Invalida refresh token |
| POST | `/api/auth/refresh` | — | Renova access token |
| PATCH | `/api/auth/password` | todos | Troca a própria senha |
| POST | `/api/auth/admin/reset-password/:userId` | admin, super_admin | Admin reseta senha |

**Formato sucesso:** `{ "sucesso": true, "dados": { ... } }`
**Formato erro:** `{ "sucesso": false, "mensagem": "..." }`

---

### 7.2 Ponto

| Método | Endpoint | Roles | Descrição |
|---|---|---|---|
| POST | `/api/ponto/marcar` | todos | Próxima marcação sequencial |
| POST | `/api/ponto/adicionar-dia` | colaborador | Dia faltante (mês atual) |
| GET | `/api/ponto/hoje` | todos | Registro de hoje |
| GET | `/api/ponto/espelho?mes=&ano=` | todos | Espelho mensal |
| GET | `/api/ponto/exportar?mes=&ano=` | todos | JSON do espelho |
| GET | `/api/ponto/exportar-excel?mes=&ano=` | todos | Download .xlsx |
| PATCH | `/api/ponto/editar/:id` | owner/admin | Editar com auditoria |

---

### 7.3 Admin

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/admin/relatorio/geral?mes=&ano=` | Resumo mensal |
| GET | `/api/admin/relatorio/detalhado?userId=&mes=&ano=` | Detalhe colaborador |
| GET | `/api/admin/relatorio/exportar-excel?userId=` | Excel colaborador |
| POST | `/api/admin/relatorio/preencher-faltantes` | Criar dias faltantes |
| GET | `/api/admin/usuarios` | Listar usuários |
| POST | `/api/admin/usuarios` | Criar usuário |
| PATCH | `/api/admin/usuarios/:id` | Editar usuário |
| DELETE | `/api/admin/usuarios/:id` | Desativar (soft) |
| GET/PATCH | `/api/admin/empresa` | Ver/atualizar empresa |
| GET/POST | `/api/admin/cursos` | CRUD cursos |
| GET/POST | `/api/admin/turmas` | CRUD turmas |
| GET/POST | `/api/admin/cargos` | CRUD cargos |

---

### 7.4 Super Admin

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/super/empresas` | Listar todas |
| POST | `/api/super/empresas` | Criar empresa + admin (transação) |
| GET | `/api/super/empresas/:id` | Detalhe |
| PATCH | `/api/super/empresas/:id` | Atualizar |
| DELETE | `/api/super/empresas/:id` | Desativar (soft) |
| DELETE | `/api/super/empresas/:id/permanente` | Excluir permanente (cascade) |
| GET | `/api/super/empresas/:id/admins` | Listar admins |
| POST | `/api/super/empresas/:id/admins` | Criar admin |

---

### 7.5 Endpoints Especiais

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| GET | `/api/empresa/config?slug=` | Público | Branding por slug |
| GET | `/health` | Público | Health check (raiz, NÃO /api/health) |

`/health` retorna: `{ "status": "ok", "timestamp": "...", "env": "..." }`

---

## 8. Segurança

### 8.1 Cenários de Auth/Autorização

| Cenário | Resultado Esperado |
|---|---|
| Rota protegida sem token | 401 Unauthorized |
| Rota admin com token de colaborador | 403 Forbidden |
| Rota super_admin com token de admin | 403 Forbidden |
| Token expirado (15 min) | 401 → refresh automático |
| Refresh expirado | 401 → logout automático → /login |
| Dados de outra empresa | 403 ou resultado vazio |

### 8.2 Rate Limiting

| Limite | Configuração |
|---|---|
| Global | 200 req / 15 min / IP |
| Login | 10 tentativas / 15 min / IP |

- [ ] 10+ tentativas de login → 429
- [ ] 200+ req rápidas → 429

### 8.3 Headers de Segurança (verificar com DevTools ou curl -I)
```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=...
Content-Security-Policy: ...
Referrer-Policy: ...
```

### 8.4 CORS e Senhas
- Apenas domínios de `CORS_ORIGINS` permitidos
- Bcrypt cost 12 — `senhaHash` NUNCA em respostas da API
- Nova senha: mín 8 chars, 1 maiúscula, 1 número

---

## 9. Edge Cases

### 9.1 Ponto

| Cenário | Esperado |
|---|---|
| Marcar às 23:59 e às 00:01 | Registros em dias diferentes |
| Marcar em fuso diferente | Servidor usa BRT (confiável) |
| Marcar em domingo | 400 — proibido |
| Tentar marcar após dia completo | 400 |
| Editar zerando (null) hora de entrada | Verificar comportamento (a confirmar) |
| Preencher faltantes mês atual | 400 — apenas meses passados |
| Preencher faltantes mês futuro | 400 — apenas meses passados |
| Adicionar dia já existente | 400 — já existe |
| Adicionar domingo | 400 — proibido |
| Adicionar dia mês passado | 400 — apenas mês atual |

### 9.2 Upload de Logo

| Cenário | Esperado |
|---|---|
| Logo > 2MB | Erro de tamanho ANTES de enviar |
| Formato .pdf | Erro de formato |
| URL quebrada | Imagem não carrega, sem crash |
| Logo base64 válida | Armazenada e exibida |
| Sem logo | Inicial do nome como fallback |

### 9.3 Multi-tenancy

| Cenário | Esperado |
|---|---|
| Admin Empresa A ver usuários Empresa B | 403 ou lista vazia |
| Colaborador acessar /api/admin/usuarios | 403 Forbidden |
| Super Admin ver dados de qualquer empresa | acesso total |
| Usuário de empresa inativa fazer login | 401 — inativo |

### 9.4 Sessões e Tokens

| Cenário | Esperado |
|---|---|
| Mesmo usuário em 2 dispositivos | Ambas sessões válidas |
| Logout em 1 dispositivo | Token daquele revogado |
| Refresh token usado 2x (replay) | Segundo uso rejeitado |
| Access token expirado | Interceptor renova |
| Ambos tokens expirados | Logout automático → /login |

### 9.5 Validações de Campos

| Campo | Casos a Testar |
|---|---|
| CPF | 10 dígitos, 12 dígitos, letras, duplicado |
| Email | Formato inválido, duplicado, sem @ |
| Slug | Caracteres especiais, espaços, duplicado |
| Justificativa | 9 chars (< min), 10 chars (= min), vazia |
| Cor primária | Hex inválido (#GGGGGG), formato errado |
| Carga horária | < 2h, > 10h, não múltiplo de 30 |

---

## 10. Checklist de Regressão

### Auth
- [ ] Login colaborador → /dashboard
- [ ] Login admin → /admin com branding da empresa
- [ ] Login super_admin → /super com branding padrão
- [ ] Logout → tokens limpos, redirect /login
- [ ] Token expirado → refresh sem interromper fluxo
- [ ] Primeiro acesso (trocarSenha=true) → /trocar-senha antes do dashboard
- [ ] Troca de senha → validações frontend (8 chars, maiúscula, número)
- [ ] Reset pelo admin → usuário com trocarSenha=true

### Ponto (Colaborador)
- [ ] Marcar entrada → botão "Saída Almoço" habilita
- [ ] Fluxo completo seg-sex (4 marcações)
- [ ] Fluxo sábado (2 marcações)
- [ ] Bloqueio domingo
- [ ] Espelho do mês atual carrega
- [ ] Navegar meses no espelho
- [ ] Editar com justificativa válida → "editado" aparece
- [ ] Adicionar dia faltante no mês atual
- [ ] Exportar Excel do espelho próprio
- [ ] Histórico de edições visível e correto

### Admin
- [ ] Dashboard KPIs corretos
- [ ] Criar colaborador → aparece na lista
- [ ] Editar colaborador → dados atualizados
- [ ] Inativar colaborador → sem login
- [ ] Relatório detalhado correto
- [ ] Preencher faltantes mês passado
- [ ] Exportar Excel colaborador
- [ ] Cor primária → aplicada imediatamente
- [ ] Upload de logo → exibida no header
- [ ] CRUD Cursos, Turmas, Aulas, Cargos (protegidos bloqueados)

### Super Admin
- [ ] Ver todas as empresas
- [ ] Criar empresa completa com admin inicial
- [ ] Editar nome/slug
- [ ] Desativar → inativa | Reativar → ativa
- [ ] Excluir permanente → dupla confirmação → removida
- [ ] Criar/editar/inativar admins de empresa
- [ ] Branding sempre padrão no super admin

### Segurança
- [ ] /admin sem auth → redirect /login
- [ ] /super como admin → 403 ou redirect
- [ ] 10 tentativas login → 429
- [ ] Headers de segurança presentes
- [ ] CORS rejeita origens não autorizadas
- [ ] Dados empresa A inacessíveis com token empresa B

---

## 11. Setup do Ambiente de Testes

### Pré-requisitos
- Node.js 20 LTS | PostgreSQL 15+ | npm 10+

### Instalação
```bash
git clone https://github.com/SumaqBrDev/BatePontosPadrao.git
cd BatePontosPadrao

# Backend
cd backend && npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev    # → http://localhost:3002

# Frontend (novo terminal)
cd ../frontend
echo "VITE_API_URL=http://localhost:3002" > .env
npm install && npm run dev    # → http://localhost:8082
```

### Variáveis de Ambiente (Backend `.env`)
```env
DATABASE_URL="postgresql://user:senha@localhost:5432/batepontos"
JWT_ACCESS_SECRET="chave-secreta-access-min-32-chars"
JWT_REFRESH_SECRET="chave-secreta-refresh-min-32-chars"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"
PORT=3002
NODE_ENV=development
CORS_ORIGINS="http://localhost:8082,http://localhost:5173"
```

### URLs

| Serviço | URL |
|---|---|
| Frontend | http://localhost:8082 |
| Backend API | http://localhost:3002/api |
| Health Check | http://localhost:3002/health |
| Prisma Studio | http://localhost:5555 |

---

## 12. Dados de Teste

> Verificar `backend/prisma/seed.ts` para credenciais exatas após seed.

### Cenários a Preparar

| Cenário | Como criar |
|---|---|
| Usuário com trocarSenha=true | Criar via admin ou reset de senha |
| Usuário inativo | Inativar via admin |
| Registro incompleto | Marcar apenas a entrada |
| Registro com histórico | Editar um registro existente |
| Empresa sem logo | Criar sem upload |
| Empresa cor personalizada | Configurar cor diferente do padrão |
| Empresa inativa | Desativar via super admin |

---

## 13. Bugs Conhecidos e Limitações

> Fonte: `README_AUDIT_REPORT.md` — auditoria realizada em 18/07/2026

### Bugs Documentados

| ID | Severidade | Descrição | Localização |
|---|---|---|---|
| BUG-001 | Média | CPF sem validação de dígitos verificadores | `admin.controller.ts` |
| BUG-002 | Baixa | Campo `feriado` no banco sem feature implementada | `tb_registros_ponto` |
| BUG-003 | Baixa | Campo `faltou` no banco sem lógica automática documentada | `tb_registros_ponto` |

### Funcionalidades Não Implementadas

| Funcionalidade | Status | Observação |
|---|---|---|
| Tolerância configurável entrada/saída | Não implementada | Documentada na UI, sem campos no banco |
| Intervalo mínimo de almoço | Não implementada | Apenas tempo máximo |
| Validação de dígitos CPF | Pendente | Apenas unicidade |
| CI/CD GitHub Actions | Pendente | `.github/workflows/` vazio |
| Testes de integração API | Planejado | Apenas testes básicos |
| Testes E2E (Playwright) | Planejado | Não implementado |

### Páginas sem Rota Confirmada no Router

| Componente | Rota esperada | Observação |
|---|---|---|
| `FinancialDashboardPage.tsx` | `/super/financeiro` ? | Dashboard Stripe |
| `SubscriptionPage.tsx` | `/assinatura` ? | Status da assinatura |
| `SolicitarAssinaturaPage.tsx` | A confirmar | Formulário de assinatura |

> **Ação para QA:** Verificar em `App.tsx` se essas rotas estão registradas e acessíveis.

---

## 14. Glossário

| Termo | Definição |
|---|---|
| **Ponto** | Registro de horário de trabalho |
| **Espelho de Ponto** | Visão consolidada mensal dos registros |
| **Marcação** | Ato de registrar horário (entrada, almoço, retorno, saída) |
| **Multi-tenancy** | Múltiplas empresas no mesmo sistema com isolamento de dados |
| **Soft Delete** | Exclusão lógica — registro inativo, dados preservados |
| **Hard Delete** | Exclusão física — dados removidos permanentemente |
| **Branding Dinâmico** | Cores e logo por empresa aplicados em runtime |
| **Slug** | Identificador único URL-friendly (ex: `jumper-escola`) |
| **Access Token** | JWT de 15min para autenticar requisições |
| **Refresh Token** | JWT de 7 dias para renovar o access token |
| **Rotação de Token** | Cada uso do refresh gera novo par de tokens |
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
| **CRUD** | Create, Read, Update, Delete |
| **Rate Limit** | Limite de requisições por tempo por IP |
| **Cascade** | Ao remover registro pai, filhos são removidos automaticamente |

---

*Documento gerado em 2026-07-25 a partir de análise completa do repositório BatePontosPadrao (commit 8951c57).*
*Fontes: README.md, ARCHITECTURE.md, docs/API.md, docs/DATABASE.md, docs/FRONTEND.md, docs/DEVELOPMENT.md, README_AUDIT_REPORT.md e código-fonte.*
