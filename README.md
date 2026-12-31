# iGreen Energy — site institucional

Site estático em **Astro 5** (SSG puro, sem blog, sem framework de UI no navegador).
Layout híbrido: navbar e heróis escuros, seções claras — inspirado no igreenclub.com.

## Páginas

| Rota | Conteúdo |
| --- | --- |
| `/` | Oferta principal (estilo Hormozi) + iGreen Club + simulador individual de economia |
| `/energia-por-assinatura` | Conexão Green + Conexão Livre |
| `/outros-produtos` | Geração Própria (Conexão Solar + Conexão Placas), Conexão Seguros, Conexão Telecom, Conexão Mob (eletropostos) |
| `/sobre-a-igreen` | História, marcos, números, parceiros e regulação da iGreen |
| `/seja-licenciado` | Oportunidade + simulador de ganhos + licenças + carreira |
| `/faq` | FAQ geral (linkado no menu e no rodapé) |
| `/parcerias-institucionais` | Landing institucional genérica: proposta, modelos de colaboração, implantação, contato |
| `/parcerias-institucionais/faq` | FAQ institucional (23 perguntas em 4 blocos) |
| `/parcerias-institucionais/simulador` | Simulador coletivo de economia |
| `/parcerias-institucionais/[slug]` | Landing personalizada de parceiro autorizado (ver abaixo) |
| `/interno/remuneracao-197608` | **Página interna** (noindex): calculadora de GP/cashback A–D — ver abaixo |
| `/politica-de-privacidade` | Política de privacidade do site |
| `/obrigado`, `/obrigado-pelo-interesse` | Páginas de obrigado (noindex) |

Páginas antigas `/geracao-propria`, `/veiculos` e `/conectividade` foram unificadas em `/outros-produtos`.
As URLs antigas têm redirecionamento **301** em `public/_redirects` (Cloudflare Pages) apontando para
as âncoras correspondentes:

| URL antiga | Novo destino |
| --- | --- |
| `/geracao-propria` | `/outros-produtos#geracao-propria` |
| `/veiculos` | `/outros-produtos#conexao-seguros` |
| `/conectividade` | `/outros-produtos#conexao-telecom` |

O site é hospedado no **GitHub Pages**, que não lê `_redirects` (esse arquivo é do Cloudflare Pages e
fica como reserva). Por isso cada URL antiga tem também uma **página estática de redirecionamento**
(`meta refresh` + `canonical` + `noindex`) em `public/geracao-propria/index.html`,
`public/veiculos/index.html` e `public/conectividade/index.html`. O Pages responde
`/veiculos` → 301 → `/veiculos/` → a página → `/outros-produtos#conexao-seguros`.
Ao mudar uma âncora, atualize as duas formas (`_redirects` **e** a página em `public/`).

> `astro preview` (local) não aplica `_redirects` e, por causa de `trailingSlash: 'never'`, responde 404
> em `/veiculos/`; a página de redirecionamento local funciona em `/veiculos` (sem barra).
> Âncoras: `#geracao-propria`, `#conexao-solar`, `#conexao-placas`, `#conexao-seguros`,
> `#conexao-telecom`, `#conexao-mob`.

O conteúdo institucional da página "Sobre a iGreen" veio de `D:\Projetos\VillaRep\iGreen\igreen_linkero.md`
e das referências oficiais: marcos de 2021 a 2026, os 6 números e regulação (ANEEL, Lei 14.300/2022, ABGD).

O rodapé de todas as páginas mostra o licenciado: **Vinícius Líbero Moreira — Licenciado Autorizado iGreen Energy (ID 197608)**.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/
npm run preview  # serve dist/ (porta 4321)
npm test         # testes das funções puras (node --test)
npm run check    # astro check (há erros antigos em EarningsSimulator/Icon, ver nota abaixo)
```

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Menu, licenciado, CNPJ, contatos, links, mensagens de WhatsApp | `src/data/site.ts` |
| Simulador individual (home, `#simulador`) | `src/components/Simulator.astro` |
| Simulador coletivo | `src/components/CollectiveSimulator.astro` |
| Cálculo de economia compartilhado (puro) | `src/lib/savings.ts` |
| Cálculo interno de GP/cashback (puro) | `src/lib/remuneration.ts` |
| Conteúdo do FAQ institucional (fonte única) | `src/data/parcerias.ts` |
| Landings de parceiros (configuração) | `src/data/partners.ts` |
| Simulador de ganhos (licenciados) | `src/components/EarningsSimulator.astro` |
| Header, footer, `<head>` | `src/components/SiteHeader.astro`, `SiteFooter.astro`, `src/layouts/BaseLayout.astro` |
| Visual / design system | `src/styles/global.css` |
| Conteúdo das páginas | `src/pages/*.astro` |
| Imagens e logos | `public/assets/` |
| Redirecionamentos 301 | `public/_redirects` |
| Capturas de tela da entrega | `docs/screenshots/` |

## Contato e WhatsApp (fonte única)

Tudo fica em `src/data/site.ts`:

- `CONTACT_WHATSAPP_E164 = '553173040623'` (formato do `wa.me`, sem `+`)
- `CONTACT_PHONE_DISPLAY = '(31) 97304-0623'` e `CONTACT_PHONE_TEL = '+5531973040623'`
- `CONTACT_EMAIL = 'vinicius@economizenaconta.com.br'`
- `whatsappUrl(message?)` monta o link com `encodeWhatsAppText()`: espaço = `%20`, acentos em
  UTF-8 (`%C3%A1`…), e `& # ? = + %` escapados; vírgula, `!`, parênteses, apóstrofo, `:`, `@`, `$`, `;`
  ficam **literais** (o `encodeURIComponent` os transformaria em `%2C`, `%21`… e alguns clientes de
  WhatsApp mostram o código em vez do caractere). `mailtoUrl(subject?)` usa `encodeURIComponent`
- `whatsappMessages.*` guarda uma mensagem por contexto (geral, consultor, solar, placas,
  elegibilidade, institucional, simulador institucional, membros, privacidade, pós-interesse)

**Nunca** escreva `wa.me/...` ou o telefone à mão em página/componente: importe `links.*`, `contact.*`
ou `whatsappUrl()`. Não reaproveite a mensagem de um contexto em outro CTA.

## Parcerias institucionais

- Rotas em `parceriasRoutes` (`src/data/site.ts`): `landing`, `faq`, `simulador`.
- O FAQ (`src/data/parcerias.ts`) é fonte única: a landing exibe uma prévia de 4 perguntas e a
  página `/parcerias-institucionais/faq` exibe todas (e gera o JSON-LD `FAQPage`).
- Simuladores: o individual (home) e o coletivo usam as mesmas funções de `src/lib/savings.ts`.
  - Modos: **R$** (base elegível mensal) ou **kWh** (consumo × valor do kWh).
  - Defaults: R$ 150 · 300 kWh · R$ 0,95/kWh (valor de exemplo, rotulado na tela) · desconto 20%.
  - Descontos disponíveis: 8, 10, 15, 20, 24 e 28% — são hipóteses de cálculo, não ofertas.
    Os maiores costumam valer só em faixas de consumo mais altas e em algumas distribuidoras.
  - Nenhum dado é enviado ou salvo: o cálculo é 100% no navegador.
- CTA de cadastro: somente links oficiais (`links.cadastroMin/Max`, `links.telecom`, etc.).
  Não construir `id`/`desc` por conta própria.
- O simulador **não** exibe categoria de bônus (A–D), GP, cashback nem percentual de remuneração.

### Landing de parceiro (`/parcerias-institucionais/[slug]`)

1. Edite `src/data/partners.ts` e adicione um objeto seguindo o tipo `PartnerPage`.
2. Enquanto `status: 'draft'`, nada é gerado (a rota não existe na build).
3. Antes de aprovar, confirme: autorização formal da instituição para uso do nome/marca
   (`hasAuthorizedBrandUse: true`), `registrationUrl` oficial completo do titular/produto correto
   e `referralAttributionVerified: true`.
4. Mude `status: 'approved'` e rode `npm run build`. A página é gerada com `noindex, follow` e
   **fora do sitemap** por padrão; só fica indexável com `indexable: true` (decisão explícita).
5. Se aprovada mas inválida (sem autorização de marca, link fora de `green.igreenenergy.com.br`,
   link sem atribuição verificada, slug inválido/duplicado), a build **falha** com a lista de
   problemas — é proposital (fail-closed).
6. Para desativar: volte para `draft` (ou remova o objeto) e rode o build de novo.

Hosts de autocadastro permitidos: `ALLOWED_REGISTRATION_HOSTS` em `src/data/partners.ts`.
Se a entidade ainda não tem link validado, deixe `registrationUrl` vazio: a página mostra apenas o
contato pelo WhatsApp, sem CTA de cadastro.

### Página interna: calculadora de remuneração

- Caminho: **`/interno/remuneracao-197608`** — `src/pages/interno/remuneracao-197608.astro`.
- Uso do licenciado. Tem `noindex, nofollow`, não tem analytics/pixel/consentimento, não está
  linkada em lugar nenhum, não entra no `sitemap.xml`, `llms.txt`, `llms-full.txt` nem nos `.md`.
- Não há linha `Disallow` no `robots.txt` de propósito (esse arquivo é público e anunciaria o caminho).
- Cálculo em `src/lib/remuneration.ts`: GP base/PRO por categoria (A 2%/4%, B 1%/2%, C 0,5%/1%,
  D 0,2%/0,4%), GP do licenciado com indicação de cliente (50%), e as duas hipóteses divergentes de
  cashback (M: 50% do GP PRO; A: 50% do GP Base quando não PRO). Nada disso é somado nem definitivo.
- Ajudas: `P = n_p × R` e `R = K × T × (1 − d)` (T é tarifa de **comissionamento**).
- Repositório privado e build estático: o HTML fica no bundle, então quem tiver o link vê a página.
  Não colocar dados de clientes, credenciais ou documentos aí.

## Simuladores — regra de cálculo

`src/lib/savings.ts` (funções puras, testadas em `tests/savings.test.mjs`):

- `economyFromBase(base, desconto%, meses)` → `{ monthly, period }`
- `collectiveEconomy({ members, adherencePct, eligibleBase, discountPct, months })`
  → `n = floor(N × adesão)`, `E mensal = n × base × desconto`, `E período = E mensal × meses`
- `baseFromKwh(kWh, tarifa)` e `averageTariff(total, kWh)`
- `eligibleBaseFromTotal(total, pctElegível)`
- `parseNumberBR('50.000') → 50000`, `parseNumberBR('1.234,56') → 1234.56`,
  `parseNumberBR('150.25') → 150.25` (ponto com 3 dígitos = milhar; com 1–2 = decimal)
- `formatBRL(n)` e `roundMoney(n)`

`tests/remuneration.test.mjs` cobre a tabela A–D e `tests/partners.test.mjs` valida URLs/slugs.
`npm test` roda os três arquivos (28 testes).

## SEO / AEO / GEO

O projeto inclui a camada técnica de descoberta e citação para buscadores e motores de IA:

| Arquivo | Função |
| --- | --- |
| `public/robots.txt` | Permite rastreamento total (inclusive treinamento), declara `Content-Signal` e aponta o sitemap. |
| `public/sitemap.xml` | Lista as 10 páginas canônicas indexáveis com `lastmod` (parceiros e página interna ficam fora). |
| `public/llms.txt` | Índice curado em Markdown para LLMs e agentes, no formato v2. |
| `public/llms-full.txt` | Corpus completo consolidado das dez páginas públicas. |
| `public/humans.txt` | Informações de equipe, operador e origem do site. |
| `public/site.webmanifest` | Manifesto PWA, com ícones 192/512/maskable e atalhos. |
| `public/**/index.md` | Versões em Markdown de cada página, referenciadas por `rel="alternate"` e `rel="describedby"` no `<head>`. |

O `BaseLayout.astro` também adiciona `canonical`, `og:image` absoluta, tags Open Graph/Twitter,
ícone Apple e o JSON-LD de `Organization` + `WebSite` (com breadcrumbs e JSON-LD `FAQPage` em `/faq`
e `/parcerias-institucionais/faq`).

Para regerar o corpus completo após editar alguma versão Markdown:

```bash
npm run generate:llms
```

O script `scripts/generate-llms-full.mjs` lê as dez páginas listadas em `pages` (de `public/`) e
regenera `public/llms-full.txt`. Ele roda automaticamente antes de `npm run build` (`prebuild`).
Ao criar uma página pública nova: adicione o `.md` em `public/`, inclua-o no array `pages`, no
`sitemap.xml` e no `llms.txt`.

Depois de publicar, valide em produção:

```bash
curl -s https://economizenaconta.com.br/robots.txt
curl -s https://economizenaconta.com.br/sitemap.xml
curl -s https://economizenaconta.com.br/llms.txt
curl -s https://economizenaconta.com.br/site.webmanifest
curl -sI https://economizenaconta.com.br/veiculos   # deve responder 301 -> /outros-produtos#conexao-seguros
```

Observação: o `robots.txt` atual permite todos os robôs, inclusive treinamento. Se quiser restringir
o treinamento no futuro, bloqueie apenas os bots de treinamento (GPTBot, ClaudeBot,
Google-Extended, CCBot, meta-externalagent etc.) e ajuste o `Content-Signal` para `ai-train=no`;
isso não precisa bloquear OAI-SearchBot, Claude-SearchBot, PerplexityBot nem o Googlebot.

## Links de conversão

Todos os URLs longos ficam apenas no `href` — nunca aparecem como texto visível (os botões dizem
"Quero economizar", "Falar com consultor", "WhatsApp" etc.). Edite em `src/data/site.ts`:

- `cadastroMin` / `cadastroMax` — autoconexão (`desc=min` / `desc=max`)
- `consultor`, `solar`, `placas`, `elegibilidade` — WhatsApp do licenciado (ID 197608)
- `whatsappInstitucional`, `whatsappSimulador`, `whatsappMembros` — WhatsApp com mensagem institucional
- `seguros` — BP Seguros; `mob` / `mobMigracao` — iGreen MOB (investimento e migração)
- `livre` — Mercado Livre de Energia; `telecom` — portabilidade de telefonia
- `licenca` — checkout da licença **Connect** (`expansao.igreenenergy.com.br`)

O botão **Falar com consultor** com ícone do WhatsApp fica no rodapé, logo abaixo da identificação
do licenciado. O link antigo do Linkero não é mais exibido.

Os vídeos incorporados usam `src/components/Video.astro` (passe o ID do YouTube e o título). Estão
em todas as páginas exceto FAQ; quando há dois vídeos na mesma seção, use `.video-grid` (2 colunas no
desktop, 1 no mobile). A imagem do app iGreen Club está em `public/assets/igreen-app-mockup.png`.
A lista de documentos PF/PJ fica em `/energia-por-assinatura#documentos`, linkada a partir da home.

## Nota sobre `astro check`

`npx astro check` acusa 15 erros **pré-existentes** (não relacionados a estas mudanças):
`src/components/EarningsSimulator.astro` (tipos implícitos) e `src/components/Icon.astro`
(importa `IconName` de `../data/slides`, arquivo ausente — é só tipo, o build funciona).
Build, testes e preview passam.

## Atenção: `node_modules` é por sistema operacional

O projeto fica em `D:\Code\sandbox\_astro\igreen`, acessível pelo Windows (`D:\...`) e pelo WSL
(`/mnt/d/...`). O npm tem um bug antigo com dependências opcionais de plataforma
(https://github.com/npm/cli/issues/4828): um `node_modules` instalado no Windows não serve no WSL,
e vice-versa — o Rollup precisa do binário nativo do seu sistema.

Se trocar de ambiente, reinstale do zero **no ambiente que vai rodar**:

```bash
rm -rf node_modules package-lock.json   # apague pelo Windows se der "Input/output error" no WSL
npm install
npm run dev
```

No WSL o Node vem do nvm (`.bashrc` já coloca `v24.1.0` no PATH).

## Requisito de Node

Astro 5 (fixado em `package.json`). Astro 6/7 exigem Node >= 22.23.4.
