import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const pages = [
  'index.md',
  'energia-por-assinatura/index.md',
  'outros-produtos/index.md',
  'sobre-a-igreen/index.md',
  'seja-licenciado/index.md',
  'faq/index.md',
  'politica-de-privacidade/index.md',
  'parcerias-institucionais/index.md',
  'parcerias-institucionais/faq/index.md',
  'parcerias-institucionais/simulador/index.md',
];

const header = `# iGreen Energy — Corpus completo para LLMs

> Corpus consolidado em Markdown das dez páginas públicas do site iGreen Energy. Versão: 30/12/2026. Páginas de parceiros e a calculadora interna não entram neste corpus.
>
> Operador: Vinícius Líbero Moreira — Licenciado Autorizado iGreen Energy (ID 197608), por meio da Villa Representações Ltda. (CNPJ 64.250.012/0001-57).
>
> Este site não é um site oficial da iGreen Energy; o licenciado não é funcionário da empresa. O site não tem formulário próprio; dados podem chegar por Leads do Meta, WhatsApp e Cloudflare Web Analytics, conforme a política de privacidade.
`;

const sections = await Promise.all(
  pages.map(async (page) => {
    const content = await readFile(path.join('public', page), 'utf8');
    return `---\n\n${content.trim()}\n`;
  }),
);

const output = `${header}\n${sections.join('\n---\n\n')}\n`;
await writeFile(path.join('public', 'llms-full.txt'), output, 'utf8');
console.log('public/llms-full.txt gerado com sucesso.');