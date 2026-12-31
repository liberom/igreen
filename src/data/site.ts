export interface NavLink {
  href: string;
  label: string;
}

/** Base URL for deployment (set via astro.config.mjs `base: '/'`) */
const base = (import.meta.env?.BASE_URL ?? '/').replace(/\/?$/, '/');

export const navLinks: NavLink[] = [
  { href: `${base}`, label: 'Início' },
  { href: `${base}sobre-a-igreen`, label: 'Sobre a iGreen' },
  { href: `${base}energia-por-assinatura`, label: 'Energia por Assinatura' },
  { href: `${base}outros-produtos`, label: 'Outros Produtos' },
  { href: `${base}faq`, label: 'FAQ' },
];

export const licensee = {
  role: 'Licenciado Autorizado iGreen Energy',
  name: 'Vinícius Líbero Moreira',
  id: '197608',
};

export const company = {
  cnpj: 'CNPJ: 44.159.238/0001-30',
  legalName: 'iGreen Energia Comércio e Serviços LTDA',
};

/* ------------------------------------------------------------------ */
/* Contato — fonte única de verdade (WhatsApp, telefone, e-mail)      */
/* ------------------------------------------------------------------ */

/** Número de WhatsApp em formato E.164 sem "+", como exige o wa.me */
export const CONTACT_WHATSAPP_E164 = '553173040623';
/** Telefone para exibição textual */
export const CONTACT_PHONE_DISPLAY = '(31) 97304-0623';
/** Telefone para links tel: */
export const CONTACT_PHONE_TEL = '+5531973040623';
/** E-mail público do licenciado */
export const CONTACT_EMAIL = 'vinicius@economizenaconta.com.br';

/**
 * Percent-encoding para o parâmetro text=.
 * Codifica o que é obrigatório (espaço → %20, acentos/UTF-8, & # ? = + % e afins),
 * mas deixa literais os sinais que não quebram a query e que alguns clientes de
 * WhatsApp exibem sem decodificar: , ! ( ) ' * : @ $ ;
 * Assim "Olá, Vinícius!" sai como "Ol%C3%A1,%20Vin%C3%ADcius!" (sem %2C nem %21).
 */
const WA_SAFE = new Set([',', '!', '(', ')', "'", '*', ':', '@', '$', ';']);

export function encodeWhatsAppText(message: string): string {
  return encodeURIComponent(message).replace(/%[0-9A-F]{2}/g, (seq) => {
    const ch = String.fromCharCode(parseInt(seq.slice(1), 16));
    return WA_SAFE.has(ch) ? ch : seq;
  });
}

/** Monta um link wa.me com mensagem pré-preenchida. */
export function whatsappUrl(message?: string): string {
  return message
    ? `https://wa.me/${CONTACT_WHATSAPP_E164}?text=${encodeWhatsAppText(message)}`
    : `https://wa.me/${CONTACT_WHATSAPP_E164}`;
}

/** Monta um link mailto: com assunto codificado. */
export function mailtoUrl(subject?: string): string {
  return subject
    ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
    : `mailto:${CONTACT_EMAIL}`;
}

/** Mensagens pré-preenchidas por contexto — não reutilizar a de um contexto em outro. */
export const whatsappMessages = {
  geral: 'Vim pelo site. Quero saber mais sobre a oferta da iGreen.',
  consultor: 'Vim pelo site. Quero saber mais sobre a Geração Própria.',
  solar:
    'Vim pelo site. Estou interessado na usina sem investimento da iGreen (Conexão Solar).',
  placas:
    'Vim pelo site. Gostaria de orçar um projeto de usina solar (Conexão Placas).',
  elegibilidade:
    'Olá, Vinícius! Quero consultar a elegibilidade da minha conta de luz para a energia por assinatura.',
  institucional:
    'Olá, Vinícius! Represento uma instituição e gostaria de conhecer a proposta de parceria em energia.',
  simuladorInstitucional:
    'Olá, Vinícius! Gostaria de avaliar o potencial de economia em energia para os membros da minha instituição.',
  membros: 'Olá, Vinícius! Gostaria de saber mais sobre o benefício de energia.',
  privacidade:
    'Olá, gostaria de fazer uma solicitação de privacidade.',
  posInteresse:
    'Olá! Preenchi o formulário sobre energia por assinatura e gostaria de saber os próximos passos.',
};

export const contact = {
  whatsapp: whatsappUrl(whatsappMessages.geral),
  phoneDisplay: CONTACT_PHONE_DISPLAY,
  phoneTel: CONTACT_PHONE_TEL,
  email: CONTACT_EMAIL,
  emailUrl: mailtoUrl('Parceria institucional — energia'),
};

/** Links de conversão. As URLs longas ficam só no href — nunca como texto visível. */
export const links = {
  cadastroMin: 'https://green.igreenenergy.com.br/autoconexao/?id=197608&desc=min',
  cadastroMax: 'https://green.igreenenergy.com.br/autoconexao/?id=197608&desc=max',
  consultor: whatsappUrl(whatsappMessages.consultor),
  solar: whatsappUrl(whatsappMessages.solar),
  placas: whatsappUrl(whatsappMessages.placas),
  elegibilidade: whatsappUrl(whatsappMessages.elegibilidade),
  whatsappInstitucional: whatsappUrl(whatsappMessages.institucional),
  whatsappSimulador: whatsappUrl(whatsappMessages.simuladorInstitucional),
  whatsappMembros: whatsappUrl(whatsappMessages.membros),
  seguros: 'https://seguros.igreenenergy.com.br?t=fL9tC7D_Y5yT1qjHk1etJUhaChpT4JFl3mSgBFs7dt9tx5wdg-4',
  mob: 'https://igreenmob.com.br/?ref=84ec7d88%2D22c3%2D4a9b%2Dbb2d%2D046c0ab3c964',
  mobMigracao: 'https://igreenmob.com.br/migracao?ref=84ec7d88%2D22c3%2D4a9b%2Dbb2d%2D046c0ab3c964',
  livre: 'https://livre.igreenenergy.com.br/?ref=84ec7d88-22c3-4a9b-bb2d-046c0ab3c964',
  telecom: 'https://telecom.igreenenergy.com.br/?id=84ec7d88-22c3-4a9b-bb2d-046c0ab3c964&autoConnection=true&chip=esim',
  licenca: 'https://expansao.igreenenergy.com.br/?id=197608&checkout=true&tipolicenca=CONNECT',
};

/** Rotas do núcleo institucional (parcerias). */
export const parceriasRoutes = {
  landing: `${base}parcerias-institucionais`,
  faq: `${base}parcerias-institucionais/faq`,
  simulador: `${base}parcerias-institucionais/simulador`,
};
