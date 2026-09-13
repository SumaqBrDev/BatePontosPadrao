# Implementation Plan: Contract Types, Lunch Rules, Salary Dashboard & Day Metrics

**Branch**: `001-tipos-contrato-metricas` | **Date**: 2025-09-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-tipos-contrato-metricas/spec.md`

---

## Summary

Add a fully configurable contract-type system to BatePontosPadrao. Contract types define per-day working hours; those hours drive lunch entitlement (> 8h/day required), day classification (complete / partial / irregular), and salary calculation (normal vs. overtime vs. excess breakdown). Three base types are seeded per company; admins can create custom types. Employees are assigned one contract type.

---

## Technical Context

**Language/Version**: TypeScript 5.x (backend: Node 20 / Express; frontend: React 18 / Vite)

**Primary Dependencies**: Prisma ORM (Neon/PostgreSQL), Zod (validation), react-hook-form, Tailwind CSS, lucide-react

**Storage**: PostgreSQL via Neon — new table `tb_tipos_contrato` with JSONB `dias_config` column; FK `tipo_contrato_id` added to `tb_usuarios`

**Testing**: Jest (backend unit tests in `backend/src/__tests__/`)

**Target Platform**: Netlify (frontend) + Render (backend API) — same infra as today

---

## Phase 0 — Research & Technical Decisions

### Decision 1: Daily schedule storage — JSONB vs. pivot table

| Option | Pros | Cons |
|---|---|---|
| JSONB `dias_config` (chosen) | Single column, no JOIN for daily lookup, flexible | Harder to query individual days with SQL indexes |
| Pivot table `tb_contrato_dias` | Relational, indexable | Extra JOIN on every ponto calculation |

**Decision**: JSONB. Daily schedule is read-only at calculation time and accessed in code, not filtered in SQL.

### Decision 2: Monthly ceiling calculation

Business convention: `fulltime = 176h`, `meio_periodo = 88h`. For custom contracts: `ceil(horasSemana × 4.33)`. The values 176 and 88 are not derived at runtime — they are stored on save and treated as authoritative.

### Decision 3: Overtime vs. excess

- **Overtime (horas extras)**: hours on a given day beyond the contracted hours for that day.
- **Excess (excedente)**: total monthly hours above the contract ceiling.
- These are distinct. An employee can have overtime days but still be within the monthly ceiling.

### Decision 4: Retroactive vs. prospective

Contract changes apply from the save date forward. Existing `RegistroPonto` records are not reprocessed. The contract assigned at record-creation time is used for classification; since we don't store it on the record, we use the currently-assigned contract (acceptable simplification for v1).

### Decision 5: Lunch rule

`temDireitoAlmoco = (horasDiaContrato > 8)`. Strict greater-than. At exactly 8h, no lunch entitlement.

---

## Phase 1 — Data Model

### New entity: `TipoContrato`

```
TipoContrato
  id             Int (PK, autoincrement)
  empresaId      UUID FK → tb_empresas
  nome           String
  tipoBase       Enum: fulltime | meio_periodo | por_horas
  horasMensuais  Int   (calculated on save, stored; 0 = unlimited for por_horas)
  diasConfig     JSONB { "1":8, "2":8, "3":8, "4":8, "5":8, "6":4 }
                       key = ISO weekday (1=Mon … 7=Sun)
  ativo          Boolean
  criadoEm       Timestamptz
  atualizadoEm   Timestamptz
```

### Modified entity: `Usuario`

```
Added field:
  tipoContratoId  Int? FK → tb_tipos_contrato
```

### Derived (not persisted): `DailySalarySummary`

Computed in the API from `RegistroPonto` + `TipoContrato` per employee per month.

---

## Phase 1 — API Contracts

### Contract CRUD

```
GET    /api/admin/contratos              → ContractType[]
POST   /api/admin/contratos              → ContractType   (body: nome, tipoBase, diasConfig, horasMensuais?)
PUT    /api/admin/contratos/:id          → ContractType   (body: nome, diasConfig, ativo)
DELETE /api/admin/contratos/:id          → 204 | 409 if active employees
```

### Employee (extended)

```
POST   /api/admin/usuarios               — body now accepts tipoContratoId?
PATCH  /api/admin/usuarios/:id           — body now accepts tipoContratoId?
                                           when set, horasMensuais is derived from the contract
```

### Salary dashboard (new)

```
GET    /api/admin/salario-mensal?mes=&ano=   → SalarioMensalColaborador[]
```

Response shape per employee:
```json
{
  "usuarioId": "...",
  "nome": "...",
  "tipoContrato": "Full Time",
  "tipoBase": "fulltime",
  "horasContratoMes": 176,
  "horasNormaisMin": 8400,
  "horasExtrasMin": 1080,
  "horasTotaisMin": 9480,
  "horasExcedenteMin": 0,
  "salarioBase": 3000.00,
  "valorHora": 17.045,
  "pagamentoNormal": 2386.36,
  "pagamentoExtras": 306.82,
  "pagamentoTotal": 2693.18,
  "valorExcedente": 0,
  "diasCompletos": 18,
  "diasParciais": 2,
  "diasIrregulares": 1,
  "diasFalta": 0,
  "diasNaoLaborais": 4
}
```

---

## Phase 1 — Quickstart (Smoke Test Sequence)

1. Run migration SQL → table `tb_tipos_contrato` appears, `tb_usuarios` has `tipo_contrato_id` column.
2. Run seed → 3 contracts appear per company in `GET /api/admin/contratos`.
3. Create new contract via POST → response includes calculated `horasMensuais`.
4. Assign contract to employee via PATCH → `GET /api/admin/usuarios/:id` returns `tipoContratoId` and `horasMensuais` matches.
5. Open BatePonto for an employee with "Meio Período" (4h/day) → no lunch stamps required → day total computes correctly.
6. Open salary dashboard → normal/overtime/excess split appears per employee.
7. Open Espelho → each day shows Complete / Partial / Irregular badge.

---

## Constraints & Out of Scope (v1)

- No per-record contract snapshot: classification uses the currently assigned contract (prospective only).
- No overtime pay multiplier: overtime is shown as a reference, always at base rate.
- Sunday is always non-working and not configurable.
- No bulk re-assignment when a contract is edited: employees keep the contract; only future records are affected.
