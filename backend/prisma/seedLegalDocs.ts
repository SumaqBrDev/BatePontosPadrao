/**
 * Registro versionado de documentos legais — LGPD (PER-18)
 * ─────────────────────────────────────────────────────────
 * Fonte de verdade: tabela `tb_documentos_legais` (modelo `DocumentoLegal`).
 *
 * ESTADO ATUAL:
 * - v1 (desenvolvimento): PLACEHOLDERS de desenvolvimento, explicitamente
 *   marcados, NÃO são texto legal definitivo (ver `docs/legal-approval-record.md`).
 * - v2 (MVP para teste de usuário): conteúdo mínimo real (controlador, contatos,
 *   retenção, bases legais propostas, DPA, transferências, SLA de melhores
 *   esforços) derivado das minutas de `docs/`. Ainda NÃO aprovado pelo
 *   jurídico/DPO — itens `[APROVAR]` pendentes. Nunca descrever como
 *   "conforme", "certificada" ou "LGPD-proof".
 *
 * Regras de integridade:
 * - O hash é SHA-256 do conteúdo EXATO armazenado em `conteudoMd`.
 * - Idempotente: chave (tipo, versao). Re-execução não duplica.
 * - Conteúdo alterado para a MESMA (tipo, versao) → erro fatal (nunca
 *   sobrescrever histórico). Alteração real exige nova versão.
 */
import * as crypto from 'crypto';
import type { PrismaClient } from '@prisma/client';

const BANNER = `> **⚠️ PLACEHOLDER DE DESENVOLVIMENTO — AGUARDANDO APROVAÇÃO LEGAL/DPO.**
> Este texto NÃO é um documento legal definitivo. Ele existe apenas para que a
> engenharia possa validar o fluxo (PER-18). O conteúdo aprovado substituirá
> esta versão por uma NOVA versão do documento (nunca por edição desta).
> Contato de privacidade (placeholder): privacidade@batepontos.com.br
`;

function placeholder(titulo: string, secoes: { titulo: string; nota: string }[]): string {
  const secoesMd = secoes
    .map(
      (s) => `## ${s.titulo}\n\n${s.nota}\n\n_[Redigir com o jurídico/DPO.]_\n`
    )
    .join('\n');
  return `${BANNER}\n# ${titulo}\n\n${secoesMd}`;
}

export interface DocumentoLegalSeed {
  tipo: string;
  slug: string;
  versao: number;
  titulo: string;
  conteudoMd: string;
  vigenteDesde: Date;
}

/** SHA-256 do conteúdo EXATO (hex, 64 chars). */
export function sha256(conteudo: string): string {
  return crypto.createHash('sha256').update(conteudo, 'utf8').digest('hex');
}

/** Conteúdos placeholder de desenvolvimento — substituir por versões aprovadas. */
export function documentosLegaisDev(): DocumentoLegalSeed[] {
  const vigenteDesde = new Date('2026-08-17T00:00:00.000Z');
  return [
    {
      tipo: 'terms',
      slug: 'termos',
      versao: 1,
      titulo: 'Termos de Serviço',
      conteudoMd: placeholder('Termos de Serviço — BatePontos', [
        { titulo: '1. Objeto e aceitação', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Descrever o serviço de controle de ponto e a aceitação dos termos.' },
        { titulo: '2. Cadastro e conta', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Descrever responsabilidades do titular da conta e do empregador.' },
        { titulo: '3. Obrigações das partes', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Obrigações do cliente e do fornecedor.' },
        { titulo: '4. Uso aceitável e restrições', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Usos permitidos e proibidos do serviço.' },
        { titulo: '5. Contratos de trabalho e dados de empregados', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Papel do cliente como controlador dos dados de seus empregados.' },
        { titulo: '6. Propriedade intelectual', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Direitos sobre o software e conteúdos.' },
        { titulo: '7. Limitação de responsabilidade', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Limites e exclusões de responsabilidade.' },
        { titulo: '8. Rescisão', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Condições de encerramento da conta e efeitos.' },
        { titulo: '9. Foro e legislação aplicável', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Foro e lei aplicável.' },
      ]),
      vigenteDesde,
    },
    {
      tipo: 'privacy',
      slug: 'privacidade',
      versao: 1,
      titulo: 'Política de Privacidade',
      conteudoMd: placeholder('Política de Privacidade — BatePontos', [
        { titulo: '1. Controlador', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Identificar o controlador (nome legal).' },
        { titulo: '2. Dados coletados', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Listar as categorias de dados do inventário (docs/privacy-data-inventory.md).' },
        { titulo: '3. Finalidades e bases legais', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Reproduzir a matriz de finalidades/bases aprovada.' },
        { titulo: '4. Compartilhamento', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Provedores (hospedagem, pagamento, banco) e transferências.' },
        { titulo: '5. Retenção e eliminação', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Prazos de retenção e procedimento de eliminação/anonimização.' },
        { titulo: '6. Direitos do titular', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Acesso, correção, portabilidade, revogação de consentimento, oposição.' },
        { titulo: '7. Segurança', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Medidas técnicas e organizacionais.' },
        { titulo: '8. Contato do DPO', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Caminho de contato e escalada.' },
      ]),
      vigenteDesde,
    },
    {
      tipo: 'cookies',
      slug: 'cookies',
      versao: 1,
      titulo: 'Política de Cookies',
      conteudoMd: placeholder('Política de Cookies — BatePontos', [
        { titulo: '1. O que são cookies', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Explicação geral sobre cookies e armazenamento local.' },
        { titulo: '2. Cookies utilizados', nota: 'Estado atual (2026-08-17): o sistema NÃO utiliza cookies não essenciais nem scripts de terceiros. O mecanismo de preferências existe, mas nenhum provedor opcional está integrado.' },
        { titulo: '3. Gerenciamento de preferências', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Como o usuário altera as preferências (Central de Privacidade).' },
      ]),
      vigenteDesde,
    },
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
//  CONTEÚDO MVP (v2) PARA TESTE DE USUÁRIO — revisão jurídica/DPO PENDENTE.
//  Derivado das minutas `docs/{terms-of-service,privacy-policy,cookie-policy}-draft.md`.
//  Dados do controlador e contatos foram fornecidos pelo controlador em 2026-08-18.
//  Itens `[APROVAR]` exigem validação legal. NUNCA editar a v1 (imutável).
// ─────────────────────────────────────────────────────────────────────────────

const MVP_BANNER = `> **⚠️ MVP — revisão jurídica pendente.** Este é o conteúdo mínimo
> disponibilizado para testes de usuário. Ainda não passou por revisão
> jurídica/DPO final: itens marcados com [APROVAR] dependem de validação.
> Nada aqui é parecer jurídico nem certificação de conformidade com a LGPD.
`;

const CONTROLADOR_LINHAS = `- **Controlador:** StratAI Consulting — CNPJ **59.686.098/0001-25**
- **Endereço:** Rua Bruno Fiedler 101, Bairro Ribeirão Areia, Pomerode/SC
- **Canal único de privacidade, direitos do titular, incidentes e suporte:** **stratai-consulting@outlook.com** — telefone **(48) 99183-8582**`;

const RETENCAO_MVP = `> Prazos abaixo são **propostas operacionais para o MVP**; nenhum prazo é
> definitivo sem aprovação legal. Ainda não há job automatizado de eliminação —
> a eliminação sob demanda será tratada pelo canal de privacidade. [APROVAR]

- **Conta e perfil** — enquanto a conta existir + 30 dias após encerramento solicitado [APROVAR]
- **Registros de ponto e auditoria** — 5 anos (prazo prescricional trabalhista — proposta) [APROVAR]
- **Histórico de edições** — 5 anos após a edição [APROVAR]
- **Ledger de consentimento** — enquanto a conta existir + 5 anos após encerramento [APROVAR]
- **Sessões e logs** — 180 dias após o evento [APROVAR]
- **Billing/Stripe** — 5 anos (obrigações fiscais/tributárias) [APROVAR]
- **Atendimentos e exportações** — 2 anos após o atendimento [APROVAR]`;

const PAPEIS_LGPD = `**Papéis LGPD (proposta — [APROVAR]):** em relação aos dados dos
empregados/professores cadastrados pelo Cliente, o **Cliente é controlador** e o
Fornecedor atua como **operador**, vinculado por contrato de operação de dados
(DPA) [APROVAR: celebrar DPA]. Em relação aos dados de cadastro da conta
empresarial, o Fornecedor atua como controlador. Qualificação a confirmar pelo
jurídico caso a caso.`;

const TERMOS_V2 = `${MVP_BANNER}
# Termos de Serviço — BatePontosPadrao

_Versão 2 (MVP para teste de usuário) — revisão jurídica pendente._

## 1. Serviço e partes

1.1. O BatePontosPadrao é uma plataforma SaaS multi-empresa de controle
eletrônico de jornada de trabalho e de carga horária pedagógica: marcações de
ponto (entrada, saída para almoço, retorno, saída), espelho mensal, relatórios,
exportações (JSON/Excel/CSV), edição de registros com justificativa e trilha de
auditoria, gestão de usuários e módulo pedagógico (cursos, aulas, turmas,
cargos, professores).

1.2. O serviço é fornecido por **StratAI Consulting** — CNPJ **59.686.098/0001-25**,
Rua Bruno Fiedler 101, Bairro Ribeirão Areia, Pomerode/SC ("Fornecedor").
Contratante ("Cliente") é a pessoa jurídica que cria ou administra uma conta na
Plataforma.

## 2. Cadastro, trial e planos

2.1. Novo cadastro inclui período de teste ("trial") de **30 dias** sem cobrança.
Após o trial, a assinatura é mensal (**R$ 450,00/mês**) ou anual
(**R$ 5.100,00/ano**) [APROVAR: confirmação de preços, reajuste, reembolso e
condições comerciais].

2.2. O pagamento é processado pelo **Stripe** (processador externo). A Plataforma
**não armazena dados de cartão** — eles são tratados exclusivamente pelo Stripe.

## 3. Obrigações do Cliente e papéis LGPD

3.1. O Cliente é responsável pela veracidade e licitude dos dados cadastrados,
pela gestão dos acessos de seus usuários e pela instrução quanto ao uso correto
da Plataforma.

3.2. ${PAPEIS_LGPD}

3.3. **Menores de idade.** A Plataforma não oferece auto-registro de menores e
destina-se ao controle de jornada de empregados adultos. Se um Cliente tiver
empregado legalmente menor de idade, o Cliente detém a base legal própria para
esse processamento e deve comunicá-lo ao Fornecedor pelo canal de privacidade
(§8) [APROVAR: redação final].

## 4. Retenção de dados (proposta MVP)

${RETENCAO_MVP}

## 5. Disponibilidade, suporte e SLA

5.1. A Plataforma é fornecida em regime de **melhores esforços**. **Não há SLA
(nível de serviço) garantido nesta versão MVP** — não há metas de disponibilidade,
créditos ou multas contratuais [APROVAR].

5.2. Suporte, questões contratuais e avisos de indisponibilidade: único canal
**stratai-consulting@outlook.com** — telefone **(48) 99183-8582**.

## 6. Incidentes de segurança

6.1. Suspeitas e incidentes de segurança devem ser reportados imediatamente ao
canal único **stratai-consulting@outlook.com** — telefone **(48) 99183-8582**.
O Fornecedor avaliará o incidente e, quando houver risco a titulares, notificará
conforme a LGPD [APROVAR: prazos e redação].

## 7. Encerramento e efeitos

7.1. O Cliente pode encerrar a assinatura pelo portal Stripe e solicitar o
encerramento da conta pelo canal de privacidade. Ainda não há fluxo self-service
de encerramento/eliminação; o pedido será tratado pelo canal único [APROVAR:
fluxo e prazos].

7.2. Após o encerramento, os dados serão mantidos conforme a retenção (§4) e
eliminados ou anonimizados quando cabível [APROVAR].

## 8. Contato e direitos

- Privacidade, direitos do titular (LGPD Art. 18), incidentes e suporte:
  **stratai-consulting@outlook.com** — telefone **(48) 99183-8582**.
- A Política de Privacidade e a Política de Cookies integram estes Termos.

## 9. Legislação aplicável e foro

9.1. Estes Termos regem-se pela legislação brasileira, em especial a Lei
13.709/2018 (LGPD) e a legislação trabalhista aplicável ao controle de jornada.

9.2. Fica eleito o foro da comarca de **Pomerode/SC** para dirimir controvérsias
[APROVAR: foro; avaliar cláusula de arbitragem].`;

const PRIVACIDADE_V2 = `${MVP_BANNER}
# Política de Privacidade — BatePontosPadrao

_Versão 2 (MVP para teste de usuário) — revisão jurídica pendente._

## 1. Controlador e contato

${CONTROLADOR_LINHAS}

## 2. Papéis das partes

${PAPEIS_LGPD}

## 3. Dados pessoais processados

- **Identificação** — nome, CPF, e-mail, telefone (cadastro)
- **Vínculo organizacional** — empresa, cargos, turmas, professores
- **Registros de jornada** — marcações de ponto, faltas, feriados, status diário
- **Histórico de edições** — snapshots com justificativa (auditoria obrigatória)
- **Sessão e autenticação** — tokens, IP, user-agent (tb_sessoes)
- **Consentimento LGPD** — eventos de concessão/revogação (ledger imutável)
- **Assinatura/billing** — via Stripe, **sem dados de cartão**

3.1. Os campos de IP/user-agent do ledger de consentimento permanecem vazios até
aprovação legal explícita para sua coleta [APROVAR].

## 4. Finalidades e bases legais (proposta técnica)

> Nenhuma base legal é definitiva sem aprovação do DPO. Identificadores curtos
> são os registrados no ledger de consentimento.

- **service** (Termos) — obrigatória — execução de contrato (Art. 7º, V, LGPD) [APROVAR]
- **service_privacy** (Política de Privacidade) — obrigatória — legítimo interesse e transparência (Arts. 6º/7º, LGPD) [APROVAR]
- **marketing** / **newsletter** / **analytics** — opcionais (opt-in) — consentimento (Art. 7º, I, LGPD) [APROVAR]

4.1. Consentimentos opcionais são revogáveis a qualquer momento pela Central de
Privacidade, sem impacto no acesso ao serviço. Nenhum provedor de
marketing/analytics está integrado hoje.

## 5. Retenção de dados (proposta MVP)

${RETENCAO_MVP}

## 6. Compartilhamento e transferências

Provedores atuais e regiões verificadas em 2026-08-18:

- **Neon (PostgreSQL)** — banco de dados — região **aws-sa-east-1 (Brasil)**
- **Render** — hospedagem do backend — região **sa-east-1 (Brasil)**
- **Netlify** — hospedagem do frontend — CDN global; build na região padrão da Netlify (EUA) [APROVAR: confirmar]
- **Stripe** — pagamentos — **EUA**

6.1. A Plataforma **não vende dados pessoais**. Dados são compartilhados apenas
com esses provedores para a operação do serviço e com autoridades quando exigido
por lei. Transferências internacionais ocorrem quando dados são processados nos
EUA (Stripe; build Netlify): mecanismo de transferência a documentar (ex.:
cláusulas-padrão contratuais) [APROVAR].

## 7. Direitos do titular (LGPD, Art. 18)

- **Acesso e portabilidade** — export self-service autenticado (nunca inclui
  senhas, tokens ou dados de outros usuários).
- **Correção** — edição de perfil; edições de ponto exigem justificativa e geram auditoria.
- **Revogação de consentimento** — Central de Privacidade (finalidades opcionais).
- **Demais direitos (eliminação, anonimização, oposição) e requisições** — canal
  único **stratai-consulting@outlook.com** [APROVAR: prazo de resposta].

## 8. Segurança

Medidas implementadas: hash bcrypt (custo 12), JWT com sessão absoluta de 10
minutos, rate limiting, Helmet/CSP, isolamento por empresa + RLS, trilha de
auditoria de edições, webhooks Stripe idempotentes. Limitações conhecidas
(divulgação honesta): tokens de autenticação em localStorage (sem cookie
httpOnly) e refresh token sem rotação no reuso [APROVAR].

## 9. Menores de idade

A Plataforma não oferece auto-registro de menores. Se um Cliente processar dados
de empregado legalmente menor, o Cliente detém a base legal própria e deve
comunicar o Fornecedor pelo canal de privacidade [APROVAR].

## 10. DPA — compromissos mínimos

[APROVAR: celebrar contrato de operação de dados (DPA)]. Compromissos mínimos
propostos:

- Partes, papéis, categorias de dados e instruções documentadas
- Confidencialidade e acesso mínimo ao necessário
- Notificação de incidentes pelo canal único
- Assistência em requisições de titulares
- Subprocessadores: Neon, Stripe, Netlify, Render
- Salvaguardas para transferência internacional
- Eliminação ou retorno dos dados ao término
- Proibição de venda ou reutilização não autorizada

## 11. Incidentes

Suspeitas ou incidentes de segurança: reportar imediatamente ao canal único
**stratai-consulting@outlook.com** — telefone **(48) 99183-8582** [APROVAR:
procedimento e prazos de notificação à ANPD/titulares].

## 12. Versão e vigência

Versão 2 (MVP) — vigente desde 2026-08-18 para fins de teste de usuário; sujeita
à revisão jurídica/DPO. A versão 1 permanece imutável no registro.`;

const COOKIES_V2 = `${MVP_BANNER}
# Política de Cookies e Armazenamento no Navegador — BatePontosPadrao

_Versão 2 (MVP para teste de usuário) — revisão jurídica pendente._

## 1. Estado atual

A Plataforma **não utiliza cookies não essenciais e não carrega scripts opcionais
de terceiros** (analytics, marketing ou publicidade). Nenhum provedor opcional
está integrado.

## 2. Armazenamento necessário (sempre ativo)

- **accessToken / refreshToken** — localStorage — autenticação (JWT; sessão
  absoluta de 10 min; refresh 7 dias). Limitação conhecida: sem cookie httpOnly.
- **Dados de sessão e branding** — localStorage — restauração da sessão; limpos no logout.
- **batepontos:cookie-preferences:v1** — localStorage — preferências de cookies/scripts opcionais.
- Registro de sessão no servidor (tb_sessoes) — IP, user-agent, expiração (não é cookie).

## 3. Categorias opcionais — nenhuma ativa

Analytics, marketing e publicidade: **nenhum provedor integrado**. A fronteira
técnica de carregamento de scripts opcionais existe, mas **nenhum script opcional
é carregado hoje**, independentemente das preferências salvas.

## 4. Como controlar as preferências

- **Banner de cookies** — "Aceitar todos", "Apenas necessários" ou "Personalizar"
  (categorias opcionais começam desativadas).
- **Central de Privacidade** (autenticado) — rever e alterar preferências a
  qualquer momento.
- Limpar os dados do site no navegador remove as chaves de localStorage e reexibe
  o banner; atenção: isso também encerra a sessão (será necessário novo login).

## 5. Stripe (domínio externo)

O checkout e o portal de assinaturas são hospedados pelo **Stripe** em domínio
próprio; a política de cookies do Stripe se aplica nessas páginas. A Plataforma
não controla nem acessa esses cookies.

## 6. Contato

${CONTROLADOR_LINHAS}

Dúvidas sobre esta política: **stratai-consulting@outlook.com** — telefone
**(48) 99183-8582**.

## 7. Versão

Versão 2 (MVP) — vigente desde 2026-08-18; sujeita à revisão jurídica/DPO. A
versão 1 permanece imutável no registro.`;

/** Conteúdos MVP (v2) para teste de usuário — revisão jurídica/DPO pendente. */
export function documentosLegaisMvp(): DocumentoLegalSeed[] {
  const vigenteDesde = new Date('2026-08-18T00:00:00.000Z');
  return [
    {
      tipo: 'terms',
      slug: 'termos',
      versao: 2,
      titulo: 'Termos de Serviço',
      conteudoMd: TERMOS_V2,
      vigenteDesde,
    },
    {
      tipo: 'privacy',
      slug: 'privacidade',
      versao: 2,
      titulo: 'Política de Privacidade',
      conteudoMd: PRIVACIDADE_V2,
      vigenteDesde,
    },
    {
      tipo: 'cookies',
      slug: 'cookies',
      versao: 2,
      titulo: 'Política de Cookies',
      conteudoMd: COOKIES_V2,
      vigenteDesde,
    },
  ];
}

export interface SeedLegalDocsResult {
  criados: number;
  existentes: number;
}

/**
 * Núcleo idempotente do seed.
 * - Chave de lookup: (tipo, versao).
 * - Mesma chave + mesmo hash → skip (existentes++).
 * - Mesma chave + hash DIFERENTE → erro fatal (histórico nunca é reescrito).
 */
async function seedDocumentos(
  prisma: Pick<PrismaClient, 'documentoLegal'>,
  documentos: DocumentoLegalSeed[],
  ativo: boolean
): Promise<SeedLegalDocsResult> {
  let criados = 0;
  let existentes = 0;

  for (const doc of documentos) {
    const hash = sha256(doc.conteudoMd);

    const existente = await prisma.documentoLegal.findUnique({
      where: { tipo_versao: { tipo: doc.tipo, versao: doc.versao } },
    });

    if (existente) {
      if (existente.hash !== hash) {
        throw new Error(
          `[seedLegalDocs] CONFLITO: (tipo=${doc.tipo}, versao=${doc.versao}) já existe ` +
            `com hash diferente. Nunca reescreva um documento publicado — crie uma nova versão.`
        );
      }
      existentes += 1;
      continue;
    }

    if (ativo) {
      await prisma.documentoLegal.updateMany({
        where: { tipo: doc.tipo, ativo: true },
        data: { ativo: false },
      });
    }

    await prisma.documentoLegal.create({
      data: {
        tipo: doc.tipo,
        slug: doc.slug,
        versao: doc.versao,
        titulo: doc.titulo,
        conteudoMd: doc.conteudoMd,
        hash,
        vigenteDesde: doc.vigenteDesde,
        ativo,
      },
    });
    criados += 1;
  }

  return { criados, existentes };
}

/**
 * Seed idempotente dos documentos legais (v1 — placeholders de desenvolvimento).
 * - Chave de lookup: (tipo, versao).
 * - Mesma chave + mesmo hash → skip (existentes++).
 * - Mesma chave + hash DIFERENTE → erro fatal (histórico nunca é reescrito).
 */
export async function seedLegalDocs(
  prisma: Pick<PrismaClient, 'documentoLegal'>
): Promise<SeedLegalDocsResult> {
  return seedDocumentos(prisma, documentosLegaisDev(), false);
}

/**
 * Seed idempotente do conteúdo MVP (v2 — teste de usuário, revisão jurídica
 * pendente). Mesmas regras de integridade da v1: nunca reescrever histórico;
 * alteração real exige nova versão.
 */
export async function seedLegalDocsMvp(
  prisma: Pick<PrismaClient, 'documentoLegal'>
): Promise<SeedLegalDocsResult> {
  return seedDocumentos(prisma, documentosLegaisMvp(), true);
}
