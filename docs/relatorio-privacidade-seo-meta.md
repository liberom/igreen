# Relatório de implementação — política final, consentimento, Meta Pixel, Cloudflare Web Analytics e páginas de agradecimento

Data: 21/12/2026  
Escopo: site Economize na Conta (Astro, `D:\Code\sandbox\_astro\igreen`)  
Estado: alterações locais; **nenhum commit, push ou deploy** executado.

## 1. Decisões

- **Política final:** `/politica-de-privacidade/` passa a ser a versão final 1.0, indexada (`index, follow`), sem banner de rascunho e sem lista de pendências. Continuam fora do sitemap e do `llms.txt` as duas páginas de agradecimento (`/obrigado/` e `/obrigado-pelo-interesse/`).
- **Controladora:** apenas Villa Representações Ltda. — CNPJ 64.250.012/0001-57. Vinícius Líbero Moreira aparece como licenciado operador (ID 197608) e como pessoa que opera o site por meio da Villa. A iGreen Energia Comércio e Serviços LTDA aparece como fornecedora do serviço, contratante/contratada e emissora de boletos/contrato; no contexto da contratação, ela trata os dados dela conforme a contratação e a política oficial.
- **Dados:** formulários do Meta pedem nome completo, número de telefone celular e e-mail. Posteriormente, quando o interessado quiser seguir para a contratação, ele pode enviar por WhatsApp ou pelo fluxo comercial uma foto da última conta de luz; a foto pode conter dados pessoais e financeiros. Há também conversas de WhatsApp, logs de hospedagem e links/vídeos externos.
- **Retenção:** “até a exclusão, com no mínimo 12 meses, salvo obrigação legal”. Se o titular pedir exclusão antes do prazo, o fornecedor pode manter o dado apenas na medida necessária para obrigação legal ou defesa de direito; o restante é excluído.
- **Cloudflare Web Analytics:** componente novo que lê `PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN`. É sem cookie e sem identificadores persistentes. Sem token, a tag não emite nada. As páginas de agradecimento recebem `showAnalytics={false}`.
- **Meta Pixel:** continua carregando somente após consentimento de marketing, com ID válido, e não nas páginas de agradecimento. Sem eventos customizados, advanced matching, data params ou remarketing; apenas PageView.
- **Sem `<noscript>` do Meta:** a imagem 1×1 poderia carregar sem consentimento. Continua omitida.
- **Sem commit/push/deploy:** o usuário fará o commit e o deploy posteriormente.

## 2. Arquivos alterados/criados

| Arquivo | Ação | Observação |
|---|---|---|
| `src/pages/politica-de-privacidade.astro` | reescrito | Versão final 1.0, indexada, sem rascunho/pendências; controladora Villa; dados de Leads do Meta e foto da conta; Cloudflare; retenção com 12 meses; direitos via WhatsApp. |
| `public/politica-de-privacidade/index.md` | novo | Espelho Markdown final, usado no `llms-full.txt`. |
| `src/components/CloudflareAnalytics.astro` | novo | Insere a tag do Cloudflare somente se o token existir. |
| `src/layouts/BaseLayout.astro` | alterado | Prop `showAnalytics`, import/render do Cloudflare, e `showAnalytics={false}` nas agradecimentos. |
| `src/pages/obrigado.astro` e `src/pages/obrigado-pelo-interesse.astro` | alterado | `showAnalytics={false}`; continuam sem pixel, banner, JSON-LD e noindex. |
| `public/llms.txt` | alterado | Link para a política; observação de dados atualizada. |
| `scripts/generate-llms-full.mjs` | alterado | Inclui a política; cabeçalho com nove páginas e data 21/12/2026; remove a frase de não coleta. |
| `public/sitemap.xml` | alterado | 9 URLs canônicas, incluindo `/politica-de-privacidade/`. |
| `public/humans.txt` | alterado | Link para a política do site, data 21/12/2026 e observação de dados atualizada. |
| `public/index.md` e os demais `public/*/index.md` | alterados | Troca da frase “não realiza coleta” pela descrição de Leads do Meta/WhatsApp/Cloudflare. |
| `.env.example` e `.env` | alterados | `PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN` adicionado; ainda vazio. |
| `.github/workflows/deploy.yml` | alterado | Passa `PUBLIC_META_PIXEL_ID` e `PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN` do ambiente do job para o build. |
| `docs/relatorio-privacidade-seo-meta.md` | reescrito | Este relatório. |

## 3. Verificação estática

- `npm run build`: **sucesso**, 11 páginas (8 canônicas + política + 2 agradecimentos), ~1,7 s.
- `/politica-de-privacidade/`: robots `index, follow, max-image-preview:large`; sem banner de rascunho; controladora Villa; retenção com 12 meses; dados de Meta, foto da conta, WhatsApp, logs, Cloudflare e Meta Pixel; página indexada.
- `/obrigado/` e `/obrigado-pelo-interesse/`: sem Cloudflare, sem Meta, sem banner, sem JSON-LD, com `noindex, follow`.
- `public/sitemap.xml`: 9 URLs válidas; inclui a política.
- `public/llms.txt`: inclui a política.
- `dist/llms-full.txt`: inclui a política; cabeçalho com nove páginas.
- `PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN` vazio: nenhuma tag `cloudflareinsights` no HTML. A componente está pronta, mas a tag fica desativada até o token ser configurado.
- `npm run check`: 33 erros, 0 avisos, 2 dicas. Os erros são pré-existentes em componentes de simulador (`Simulator.astro` e `EarningsSimulator.astro`); nenhum nos arquivos alterados.

## 4. Pendências e limites

- **Cloudflare Web Analytics automático:** o site está com a injeção automática do Cloudflare. Nesse modo não há token para colar: o Cloudflare injeta o beacon na borda. A componente manual (`CloudflareAnalytics.astro`) está desligada porque `PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN` está vazio; ela não duplica a contagem. Se houver necessidade de usar a tag manual, aí sim é preciso o token do snippet `data-cf-beacon`.
- **Teste do Meta:** após o deploy, testar aceite/rejeição, PageView no Events Manager e ausência de evento nas páginas de agradecimento. O teste local anterior já enviou uma PageView real; se necessário, descartar no Meta Test Events.
- **Revisão jurídica:** a política é a versão final solicitada, mas pode ser corrigida posteriormente. Não substitui validação jurídica/ANPD.
- **12 meses:** mantidos na política. Se não for possível cumprir o prazo mínimo, trocar por “até a exclusão”.
- **Commit/push/deploy:** não executados.

## 5. Checklist final

- [x] Política final sem banner de rascunho e indexada.
- [x] Controladora apenas Villa; iGreen como fornecedora/contrato.
- [x] Dados de Meta, foto da conta, WhatsApp, logs e Cloudflare descritos.
- [x] Retenção com 12 meses e exceção legal; previsão para exclusão antecipada.
- [x] Cloudflare componente integrado e desligado sem token.
- [x] Agradecimentos sem analytics/pixel/banner/JSON-LD.
- [x] Sitemap e `llms-full.txt` com a política.
- [x] Cloudflare automático ativo; componente manual desligada (token vazio, sem duplicação).
- [ ] Confirmar no painel do Cloudflare que os dados de Web Analytics aparecem.
- [ ] Teste real do Meta após o deploy.
- [ ] Revisão jurídica posterior, se necessária.
- [ ] Commit/push/deploy pelo usuário.