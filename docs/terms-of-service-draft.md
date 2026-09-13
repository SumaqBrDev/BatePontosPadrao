# Termos de Serviço — BatePontosPadrao (MINUTA PARA REVISÃO)

> ## 🚫 MINUTA PARA REVISÃO LEGAL/DPO — NÃO APROVADA PARA PRODUÇÃO
>
> **Este documento é uma MINUTA de trabalho (draft) redigida pela engenharia
> para subsidiar a revisão do jurídico/DPO. NÃO está aprovada, NÃO é texto
> legal definitivo e NÃO pode ser publicada, seedada em produção nem descrita
> como "conforme", "certificada" ou "LGPD-proof".**
>
> - **Status:** `[BLOQUEADO — AGUARDANDO APROVAÇÃO LEGAL/DPO]` (técnico MVP
>   pronto para teste de usuário; aprovação jurídica pendente)
> - **Versão da minuta:** 0.2-draft | **Data da minuta:** 2026-08-18
> - **Documento de produção correspondente:** `terms` v2 (conteúdo MVP seedado
>   para teste de usuário em `tb_documentos_legais` — revisão jurídica pendente;
>   v1 placeholder de desenvolvimento permanece imutável)
> - **Dados fornecidos pelo controlador em 2026-08-18:** StratAI Consulting,
>   CNPJ 59.686.098/0001-25, Rua Bruno Fiedler 101, Bairro Ribeirão Areia,
>   Pomerode/SC; canal único de privacidade/incidentes/suporte:
>   stratai-consulting@outlook.com; telefone (48) 99183-8582.
> - **Marcadores:** `[PREENCHER]` = dado/fato a definir pelo controlador;
>   `[APROVAR]` = cláusula/decisão que exige validação jurídica.
> - **Base factual:** auditoria do sistema implementado em 2026-08-18 (lista de
>   arquivos inspecionados no rodapé). Descrições técnicas refletem o código
>   real; obrigações legais são propostas de redação, não parecer.

---

## 0. Leitura obrigatória antes da revisão

| Item | Documento | Observação |
|---|---|---|
| Controlador / operador | `docs/privacy-data-inventory.md` §1 | **StratAI Consulting** — CNPJ 59.686.098/0001-25 — Rua Bruno Fiedler 101, Bairro Ribeirão Areia, Pomerode/SC (fornecido pelo controlador 2026-08-18) |
| Matriz de finalidades e bases legais | `docs/privacy-data-inventory.md` §3 | proposta técnica `[APROVAR]` |
| Registro de aprovação | `docs/legal-approval-record.md` | produção bloqueada até DPO |
| Política de Privacidade (minuta) | `docs/privacy-policy-draft.md` | incorporada por referência (§10) |

> **Distinção contratual x consentimento (regra de redação):** a aceitação
> destes Termos é um **reconhecimento contratual** (formação do contrato de
> fornecimento de serviço). **Não** é, e não deve ser tratada como, um
> consentimento LGPD genérico. Consentimentos LGPD (marketing, newsletter,
> analytics) são **manifestações separadas, opcionais e revogáveis**,
> registradas individualmente no ledger de consentimento (`tb_consentimentos`)
> e gerenciáveis na Central de Privacidade. Esta distinção deve ser mantida
> pelo jurídico em toda a redação final.

---

## 1. Objeto e definições

1.1. **Serviço.** O BatePontosPadrao é uma plataforma SaaS multi-empresa
("Plataforma") de controle eletrônico de jornada de trabalho e de carga
horária pedagógica, que permite: registro de marcações de ponto (entrada,
saída para almoço, retorno de almoço, saída), espelho mensal de ponto,
relatórios gerenciais, exportações (JSON/Excel/CSV), edição de registros com
justificativa e trilha de auditoria, gestão de usuários por empresa, módulo
pedagógico (cursos, aulas, turmas, cargos, professores) e configuração de
branding por empresa. As funcionalidades descritas refletem o sistema
implementado; funcionalidades futuras serão comunicadas por
**stratai-consulting@outlook.com** (canal de comunicação de mudanças).

1.2. **Partes.** Contratante é a pessoa jurídica que cria ou administra a
conta da empresa na Plataforma ("Cliente" ou "Empresa"). O fornecedor é o
controlador da Plataforma, **StratAI Consulting** — CNPJ **59.686.098/0001-25**,
com sede na **Rua Bruno Fiedler 101, Bairro Ribeirão Areia, Pomerode/SC**
("Fornecedor"). Usuários finais são pessoas físicas
("colaboradores", "professores", "administradores") vinculadas ao Cliente.

1.3. **Documentos aplicáveis.** Estes Termos, a Política de Privacidade
(`docs/privacy-policy-draft.md`), a Política de Cookies
(`docs/cookie-policy-draft.md`) e, quando aplicável, o Contrato de Operação de
Dados (DPA) `[APROVAR: minuta de DPA a anexar; obrigatório se o Fornecedor for
operador dos dados dos empregados do Cliente]`.

1.4. **Versões.** Os documentos legais são **versionados e imutáveis**: cada
nova versão substitui a anterior para novos aceites e dispara o fluxo de
re-consentimento dos usuários existentes. A versão vigente é sempre a
consultável nas rotas públicas da Plataforma.

| Versão | Data | Alterações |
|---|---|---|
| 0.1-draft | 2026-08-18 | Minuta inicial de engenharia para revisão legal/DPO (não publicável) |
| 0.2-draft | 2026-08-18 | Preenchidos dados do controlador/contatos fornecidos (StratAI Consulting, canal único); adicionados retenção MVP, DPA, transferências verificadas, SLA de melhores esforços, menores e incidentes (§§4, 7, 9.5, 13, 14) |
| v2 (MVP) | 2026-08-18 | Conteúdo MVP seedado em `tb_documentos_legais` para teste de usuário — revisão jurídica pendente (nunca editar após seed; v1 imutável) |
| v1 (placeholder de desenvolvimento) | 2026-08-17 | Conteúdo placeholder seedado em `tb_documentos_legais` — substituir por versão aprovada |

Vigência efetiva da versão aprovada: `[PREENCHER: data — será `vigenteDesde` no
sistema]`.

## 2. Cadastro, contas e papéis

2.1. **Criação de conta.** A Empresa pode se cadastrar por autoatendimento
(rota `/solicitar-assinatura`), que cria, em uma única transação, a empresa, o
usuário administrador inicial e a assinatura em período de teste. `[PREENCHER:
processo de verificação/onboarding a definir]`.

2.2. **Papéis implementados.**

| Papel | Escopo | Observações técnicas verificadas |
|---|---|---|
| `super_admin` | Plataforma (todas as empresas) | Sem vínculo com empresa (`empresaId = null`); isento do gate de consentimento obrigatório |
| `administrador` | Empresa | Gerencia usuários, ponto, relatórios, branding (logo/cor), módulo pedagógico |
| `colaborador` | Próprio registro | Marca e consulta o próprio ponto; adiciona dias faltantes do mês corrente |
| `professor` | Próprias turmas | Papel derivado de cargo ativo na empresa no momento do login; registrado apenas no token de acesso (não altera o tipo de usuário no banco) |

2.3. **Responsabilidade pelas contas.** O Cliente é responsável por: (a)
manter cadastros atualizados; (b) garantir que cada usuário tenha acesso
apenas aos dados permitidos pelo seu papel; (c) comunicar imediatamente
desligamentos para desativação do acesso. `[APROVAR: prazo de comunicação]`.

2.4. **Conta administrativa.** O administrador inicial de autoatendimento
recebe senha provisória gerada pelo sistema. **Limitação conhecida:** a entrega
dessa senha por e-mail **não está implementada** (BUG-006); o Fornecedor
`[PREENCHER: fluxo de entrega de credenciais a definir/implementar]`.

## 3. Obrigações do Cliente (empresa contratante)

3.1. O Cliente declara e garante que: (a) possui poderes para contratar a
Plataforma; (b) é o **controlador** dos dados pessoais de seus empregados,
professores e demais usuários que cadastrar na Plataforma, ou atua com base
legal adequada para tanto; (c) o uso da Plataforma observa a legislação
trabalhista e previdenciária brasileira aplicável ao controle de jornada,
incluindo, quando aplicável, a CLT e normas do MTP sobre registro de ponto;
(d) não utilizará a Plataforma para processar dados de menores sem base legal
própria e sem informar o Fornecedor. **Política de menores (fornecida pelo
controlador 2026-08-18):** a Plataforma **não oferece auto-registro de menores**
e destina-se ao controle de jornada de empregados adultos. Se um Cliente tiver
empregado legalmente menor de idade, o Cliente detém a base legal própria para
esse processamento e deve comunicá-lo ao Fornecedor pelo canal de privacidade
(§13) `[APROVAR: redação final]`.

3.2. O Cliente é responsável pela veracidade e licitude das informações
cadastradas e das marcações de ponto registradas em seu nome ou por seus
usuários, bem como pela instrução de seus usuários quanto ao uso correto da
Plataforma.

3.3. **Registros de ponto e auditoria.** A Plataforma registra marcações com
horário do servidor em fuso `America/Sao_Paulo` e impõe regras de negócio
(sequência de marcações, bloqueio de domingo, sem marcações futuras, índice
único por usuário/dia). Edições manuais de ponto exigem justificativa e geram
**trilha de auditoria imutável** (snapshots anterior/novo, editor, data). O
Cliente reconhece que: (a) a auditoria documenta *quem* editou, *quando* e
*por quê*, mas não valida juridicamente o conteúdo editado; (b) a
responsabilidade pela correção material dos registros é do Cliente.

## 4. Uso aceitável e restrições

4.1. O usuário se compromete a: (a) fornecer dados verdadeiros; (b) não
compartilhar credenciais; (c) não tentar acessar dados de outra empresa,
usuário ou área restrita; (d) não usar a Plataforma para atividades ilícitas
ou que violem direitos de terceiros; (e) não realizar engenharia reversa,
extração automatizada em volume (scraping) ou teste de vulnerabilidades sem
autorização escrita do Fornecedor; (f) não contornar limites de taxa (rate
limit: 200 requisições/15 min por IP; login: 10 tentativas/15 min por IP).

4.2. O Fornecedor pode suspender preventivamente acessos em caso de indício de
comprometimento ou uso abusivo, com aviso ao Cliente tão logo seja seguro
fazê-lo pelo canal único **stratai-consulting@outlook.com** `[PREENCHER: prazo
de aviso]`.

## 5. Senhas e segurança das contas

5.1. Regras verificadas no sistema: senha com mínimo de 8 caracteres na
criação; alteração de senha exige mínimo de 8 caracteres, ao menos 1 letra
maiúscula e 1 número; após redefinição administrativa o usuário é obrigado a
trocar a senha no primeiro acesso.

5.2. O usuário é responsável pela confidencialidade de suas credenciais.
Sessões são rastreadas (IP, user-agent, ativa/inativa, expiração). O usuário
deve reportar imediatamente qualquer uso não autorizado de sua conta.

5.3. **Limitação de segurança conhecida (divulgação honesta):** os tokens de
autenticação são armazenados no `localStorage` do navegador (não em cookie
`httpOnly`). Mitigação recomendada e projeto de melhoria em curso
`[PREENCHER: prazo]`. O refresh token não sofre rotação automática no
reuso (replay aceito — BUG-004) `[APROVAR: aceitação do risco pelo Cliente /
prazo de correção]`.

## 6. Assinatura, trial e pagamentos (Stripe)

6.1. **Trial.** Novo cadastro inclui período de teste ("trial") de **30 dias**
sem cobrança, contados da criação da empresa/assinatura.

6.2. **Planos e cobrança.** Após o trial, a assinatura pode ser recorrente
mensal ou anual, conforme o plano selecionado no checkout. Os valores atualmente
descritos no produto são **R$ 450,00/mês** ou **R$ 5.100,00/ano**
(`[APROVAR: confirmação de preço, impostos, reajuste, reembolso e condições
comerciais]`). O processamento de pagamento é realizado pelo **Stripe**
(processador externo; ver Política de Privacidade §7). A Plataforma **não
armazena dados de cartão** — eles são tratados exclusivamente pelo Stripe.

6.3. **Checkout e portal.** O Cliente é direcionado ao checkout hospedado pelo
Stripe e pode gerenciar cartão e faturas pelo Portal do Cliente Stripe.
`[PREENCHER: política de reembolso e rescisão antecipada]`.

6.4. **Inadimplência.** O não pagamento pode levar a assinatura aos estados
`past_due`/`unpaid`, com restrição de acesso conforme regras de assinatura da
Plataforma. **Limitação conhecida:** a verificação de assinatura ativa hoje
restringe principalmente as rotas de assinatura/Stripe e a interface; o
bloqueio de funcionalidades administrativas por assinatura inativa é aplicado
na interface (gate de frontend) — o Cliente reconhece essa limitação
`[APROVAR: cronograma de endurecimento no backend]`.

6.5. **Cancelamento.** O cancelamento pode ser solicitado no portal
(`cancelAtPeriodEnd`), mantendo o acesso até o fim do período pago.
`[PREENCHER: destinação dos dados após cancelamento — ver §9]`.

## 7. Disponibilidade e suporte

7.1. **Nível de serviço.** A Plataforma é fornecida em regime de "melhores
esforços". **Não há SLA (nível de serviço) contratado nesta minuta nem no
conteúdo MVP v2** `[APROVAR: definir SLA, janelas de manutenção e percentual de
disponibilidade]`. Nenhuma meta de disponibilidade, crédito ou multa contratual
é prometida.

7.2. **Manutenção e interrupções.** Pode haver manutenções programadas e
interrupções não programadas. Avisos de indisponibilidade serão comunicados pelo
canal único **stratai-consulting@outlook.com** `[PREENCHER: janelas de
manutenção]`.

7.3. **Suporte.** Canal único: **stratai-consulting@outlook.com** — telefone
**(48) 99183-8582**. Sem horários/primeiro tempo de resposta contratados nesta
versão MVP `[APROVAR: canais, horários e níveis de suporte]`.

## 8. Suspensão e rescisão

8.1. **Pela Plataforma.** O Fornecedor pode: (a) desativar a empresa
(`ativo = false`), o que impede novos logins de seus usuários; (b) desativar
usuários; (c) encerrar a conta em caso de violação destes Termos, inadimplência
ou risco legal `[APROVAR: prazos e procedimento de notificação prévia]`.

8.2. **Pelo Cliente.** O Cliente pode encerrar a assinatura (portal Stripe) e
solicitar o encerramento da conta. **Limitação conhecida:** não há fluxo
self-service de encerramento de conta e eliminação de dados — a revogação de
consentimento obrigatório (termos/privacidade) é bloqueada na interface (403)
até aprovação do fluxo de encerramento. O pedido deve ser feito pelo canal único
**stratai-consulting@outlook.com** `[APROVAR: fluxo de encerramento e prazos de
eliminação]`.

8.3. **Efeitos da rescisão.** Os dados serão mantidos conforme a tabela de
retenção proposta (§9.5) e eliminados/anonimizados quando cabível
`[APROVAR: prazos e mecanismo de exportação final]`. Exclusão
permanente de empresa hoje existe apenas por ação administrativa do
`super_admin` (delete em cascata) — não é um recurso de autoatendimento.

## 9. Dados, privacidade e LGPD

9.1. A Política de Privacidade (minuta em `docs/privacy-policy-draft.md`) é
parte integrante destes Termos. Em caso de conflito, prevalece o texto mais
protetivo ao titular dos dados `[APROVAR]`.

9.2. **Papéis LGPD (proposta técnica — `[APROVAR]`):** em relação aos dados
dos empregados/usuários finais, o **Cliente é controlador** e o Fornecedor
atua como **operador**, vinculado por contrato de operação (DPA) `[APROVAR:
celebrar DPA]`. Em relação aos dados de cadastro da conta do Cliente
(controlador do serviço), o Fornecedor atua como controlador. Essa
qualificação deve ser confirmada pelo jurídico caso a caso.

9.3. **Aceite dos documentos obrigatórios.** O cadastro exige aceite dos
Termos (reconhecimento contratual) e da Política de Privacidade (ciência) —
ambos obrigatórios para operar a conta, conforme implementação (eventos de
consentimento `service` e `service_privacy` no ledger). Novas versões de
documentos obrigatórios exigem **re-consentimento** dos usuários existentes
(gate após login; rotas de recuperação permanecem acessíveis).

9.4. **Consentimentos opcionais.** Marketing, newsletter e analytics são
opcionais, revogáveis a qualquer momento pela Central de Privacidade; a
revogação não afeta o acesso ao serviço. Nenhum provedor opcional de
analytics/marketing/publicidade está integrado hoje (ver Política de Cookies).

9.5. **Retenção de dados (proposta operacional MVP — `[APROVAR]`).** Prazos
abaixo são propostas para o MVP; nenhum prazo é definitivo sem aprovação legal.
**Não há ainda job automatizado de eliminação/anônimização** — a eliminação sob
demanda será tratada pelo canal de privacidade:

| Categoria | Retenção proposta | Gatilho |
|---|---|---|
| Conta e perfil | enquanto a conta existir + 30 dias após encerramento solicitado | encerramento |
| Registros de ponto e auditoria | 5 anos (prazo prescricional trabalhista — proposta) | registro |
| Histórico de edições | 5 anos após a edição | edição |
| Ledger de consentimento | enquanto a conta existir + 5 anos após encerramento | encerramento |
| Sessões e logs | 180 dias após o evento | evento |
| Billing/Stripe | 5 anos (obrigações fiscais/tributárias) | fatura |
| Atendimentos e exportações | 2 anos após o atendimento | atendimento |

9.6. **Transferências internacionais (avaliação de 2026-08-18).** Regiões
verificadas dos provedores: **Neon** (PostgreSQL) — `aws-sa-east-1` (Brasil);
**Render** (backend) — `sa-east-1` (Brasil); **Netlify** (frontend) — CDN
global, build na região padrão da Netlify (EUA) `[APROVAR: confirmar]`; **Stripe**
(pagamentos) — EUA. Transferências internacionais ocorrem no processamento do
Stripe e no build Netlify; mecanismo de transferência (ex.: cláusulas-padrão
contratuais) a documentar `[APROVAR]`. "Nenhuma transferência planejada" não é
prova de que nenhuma ocorra.

9.7. **DPA — compromissos mínimos (`[APROVAR: celebrar contrato de operação de
dados]`).** Partes e papéis (Cliente controlador / Fornecedor operador);
categorias de dados e instruções documentadas; confidencialidade e acesso
mínimo; notificação de incidentes pelo canal único; assistência em requisições
de titulares; subprocessadores (Neon, Stripe, Netlify, Render); salvaguardas de
transferência internacional; eliminação/retorno dos dados ao término; proibição
de venda ou reutilização não autorizada.

## 10. Propriedade intelectual

10.1. A Plataforma, seu código, design, marca e documentação pertencem ao
Fornecedor ou a seus licenciantes. Esta contratação não transfere qualquer
direito de propriedade intelectual.

10.2. O Cliente mantém a titularidade dos dados que cadastra e dos registros
de ponto de seus usuários, nos limites da LGPD e da Política de Privacidade.
O Cliente concede ao Fornecedor licença limitada para processar tais dados
exclusivamente para a prestação do serviço e cumprimento de obrigações legais.

## 11. Limitação de responsabilidade

11.1. `[APROVAR: redação final da limitação — sugestão de escopo:]` o
Fornecedor não responde por: (a) danos indiretos, lucros cessantes ou perda de
dados decorrentes de caso fortuito ou força maior; (b) atos de terceiros
(hosting, Stripe, provedores); (c) decisões tomadas pelo Cliente com base em
relatórios, espelhos ou exportações; (d) inexatidão de dados inseridos por
usuários do Cliente.

11.2. A responsabilidade total do Fornecedor fica limitada ao valor pago pelo
Cliente nos últimos 12 meses `[APROVAR: teto e exclusões]`.

11.3. Nada nestes Termos exclui responsabilidade que não possa ser excluída
por lei (dolo, culpa grave, dano moral nos termos da lei, violação de dados
pessoais por culpa do operador).

## 12. Alterações destes Termos

12.1. Estes Termos podem ser alterados mediante nova versão publicada na
Plataforma, com aviso prévio `[PREENCHER: prazo — ex.: 30 dias]` aos Clientes.
A versão anterior permanece acessível/consultável (imutabilidade de versões).

12.2. Mudanças de documentos obrigatórios acionam o re-consentimento dos
usuários existentes (implementado). O uso continuado após a vigência da nova
versão pode constituir aceitação `[APROVAR: redação — ou exigir aceite
explícito]`.

## 13. Contato e encaminhamento de demandas

- Questões contratuais, suporte, avisos de indisponibilidade e encerramento de
  conta: **stratai-consulting@outlook.com** — telefone **(48) 99183-8582**
- Privacidade, direitos do titular (LGPD Art. 18) e incidentes: **mesmo canal
  único** — **stratai-consulting@outlook.com** — telefone **(48) 99183-8582**
  (substitui o placeholder de desenvolvimento privacidade@batepontos.com.br)

## 14. Legislação aplicável e foro

14.1. Estes Termos regem-se pela legislação brasileira, em especial a Lei
13.709/2018 (LGPD), o Código Civil e a legislação trabalhista aplicável ao
controle de jornada.

14.2. Fica eleito o foro da comarca de **Pomerode/SC** para dirimir controvérsias
`[APROVAR: foro; avaliar cláusula de arbitragem]`.

## 15. Disposições gerais

15.1. Tolerância não implica novação. 15.2. Se qualquer cláusula for
considerada inválida, as demais permanecem em vigor. 15.3. Estes Termos
constituem o acordo integral entre as partes quanto ao serviço, ressalvados o
DPA e demais documentos incorporados.

---

## 📋 Checklist de revisão (jurídico/DPO)

- [x] Nome legal, CNPJ e endereço do Fornecedor preenchidos (§1.2) — **StratAI Consulting, CNPJ 59.686.098/0001-25, Pomerode/SC (fornecido pelo controlador 2026-08-18)**
- [ ] Definição de papéis LGPD Cliente (controlador) x Fornecedor (operador) aprovada e DPA celebrado (§9.2, §9.7)
- [ ] Fluxo de entrega de credenciais do autoatendimento definido (§2.4)
- [ ] Política de reembolso e reajuste de preço definida (§6.2)
- [x] Canal de suporte/aviso definido (§7) — canal único stratai-consulting@outlook.com + (48) 99183-8582; SLA segue pendente `[APROVAR]`
- [ ] Procedimento de suspensão/rescisão e prazos de notificação definidos (§8)
- [ ] Fluxo de encerramento de conta + eliminação/anônimização definido (§8.2)
- [ ] Limitação de responsabilidade e teto aprovados (§11)
- [x] Foro proposto (Pomerode/SC) — sujeito a `[APROVAR]` (§14)
- [x] Retenção MVP proposta (§9.5) e transferências avaliadas (§9.6) — pendentes de `[APROVAR]`
- [x] Confirmação de que aceite dos Termos é tratado como contrato e NÃO como consentimento LGPD genérico (§0)
- [ ] Mudança de versão com re-consentimento validada com a implementação (gate `CONSENT_REQUIRED`)
- [ ] Registro de aprovação atualizado em `docs/legal-approval-record.md` (v2 MVP registrado como pendente)

---

## 🔎 Base de evidências do sistema (fontes inspecionadas — 2026-08-18)

Esta minuta descreve o sistema **como implementado**, com base na auditoria dos
seguintes arquivos do repositório (revisar junto com o jurídico; nenhuma
referência a texto legal externo foi citada como se fosse lei):

- `docs/PRODUCT.md` — visão do produto, regras de negócio, rotas (verificado contra o código)
- `docs/privacy-data-inventory.md` — inventário de dados, matriz de finalidades/bases (proposta técnica)
- `docs/legal-approval-record.md` — registro de bloqueio de produção
- `backend/prisma/schema.prisma` — modelos `Usuario`, `Empresa`, `RegistroPonto`, `HistoricoEdicao`, `Sessao`, `Assinatura`, `StripeEvent`, `DocumentoLegal`, `Consentimento`; enums de papéis/status
- `backend/prisma/seedLegalDocs.ts` — placeholders v1 e conteúdo MVP v2 (imutabilidade de versões/hash; `seedLegalDocsMvp`)
- `backend/src/middlewares/auth.ts` — JWT, sessão absoluta de 10 min (`SESSAO_MAX_MS`), papéis, `exigirHabilitado`
- `backend/src/middlewares/consentimento.ts` — gate `exigirConsentimentoVigente` (isento super_admin)
- `backend/src/routes/{auth,consent,ponto,admin,professor,stripe,public}.routes.ts` — endpoints e middlewares
- `backend/src/controllers/{auth,consent,legal-document,public}.controller.ts` — login/refresh, consentimentos, export LGPD, signup com consentimento
- `backend/src/services/consent.service.ts` e `backend/src/utils/legalDocs.ts` — finalidades, bases legais propostas, revogáveis
- `backend/src/routes/professor.routes.ts` — papel professor derivado (JWT)
- `frontend/src/services/api.ts` — tokens em `localStorage`, fluxo de refresh
- `frontend/src/contexts/cookieConsentStore.ts` — preferências de cookies/scripts opcionais (nenhum ativo)
- `frontend/src/components/{CookieBanner,LegalDocViewer,ProtectedRoute}.tsx`, `frontend/src/pages/{Termos,Privacidade,Cookies,Reconsentimento,Consentimentos}Page.tsx` — UX de documentos, gate e central de privacidade
- `frontend/src/App.tsx` — rotas públicas e protegidas

> **Aviso:** esta minuta é um artefato de engenharia para revisão. Não constitui
> parecer jurídico nem garante conformidade com a LGPD ou qualquer outra norma.
