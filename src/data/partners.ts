/**
 * Configuração das landings de parceiros (pós-autorização).
 *
 * Modelo: /parcerias-institucionais/[slug]/
 * Regras:
 * - Só entram na build as entradas com status "approved" E com as validações abaixo.
 * - Indexação é opt-in: indexable = false por padrão (noindex).
 * - Nada aqui é dado pessoal. Slugs precisam ser únicos.
 * - Rascunhos não vão para a build, sitemap nem bundle.
 * - Rode `npm run build` depois de editar: aprovações e remoções são aplicadas no build.
 */

export type CollaborationMode = 'promotion' | 'customer-referral' | 'licensed';

export interface PartnerPage {
  /** Slug da URL (minúsculas, números e hífen). */
  slug: string;
  /** 'draft' nunca é publicado. 'approved' só é publicado se as demais checagens passarem. */
  status: 'draft' | 'approved';
  /** Nome público da instituição. */
  displayName: string;
  /** Caminho em public/ (ex.: assets/parceiros/logo.png). Só com autorização de marca. */
  logoAsset?: string;
  /** Termo usado para o público da instituição: associado, filiado, colaborador... */
  audienceLabel: string;
  /** Texto aprovado pela instituição (opcional). */
  endorsedCopy?: string;
  /** Observação sobre disponibilidade do serviço na região (opcional). */
  serviceAvailabilityNote?: string;
  collaborationMode: CollaborationMode;
  /**
   * URL oficial completa do autocadastro correspondente ao titular e ao produto.
   * Sem URL validada, o CTA de cadastro não é exibido.
   */
  registrationUrl?: string;
  /** Titularidade e produto do link conferidos antes de publicar. */
  referralAttributionVerified: boolean;
  /** Mostrar o botão de atendimento pelo WhatsApp. */
  contactEnabled: boolean;
  /** Autorização de uso de marca/nome pela instituição. */
  hasAuthorizedBrandUse: boolean;
  /** Indexar no Google (padrão false → noindex). */
  indexable: boolean;
}

/** Hosts oficiais permitidos para URLs de autocadastro. */
export const ALLOWED_REGISTRATION_HOSTS = ['green.igreenenergy.com.br'];

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** URL https absoluta em host oficial permitido (sem protocol-relative, javascript:, sufixo falso). */
export function isValidRegistrationUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return false;
    if (url.username || url.password) return false;
    return ALLOWED_REGISTRATION_HOSTS.includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/** Retorna os problemas que impedem a publicação de uma entrada aprovada. */
export function partnerProblems(entry: PartnerPage): string[] {
  const problems: string[] = [];
  if (!SLUG_RE.test(entry.slug)) problems.push(`slug inválido: "${entry.slug}"`);
  if (!entry.displayName.trim()) problems.push('displayName vazio');
  if (!entry.audienceLabel.trim()) problems.push('audienceLabel vazio');
  if (!entry.hasAuthorizedBrandUse) problems.push('sem autorização de marca (hasAuthorizedBrandUse=false)');
  if (entry.registrationUrl && !entry.referralAttributionVerified)
    problems.push('registrationUrl presente sem referralAttributionVerified=true');
  if (entry.registrationUrl && !isValidRegistrationUrl(entry.registrationUrl))
    problems.push(`registrationUrl fora dos hosts permitidos: ${entry.registrationUrl}`);
  if (entry.logoAsset && !/^assets\/[a-zA-Z0-9._/-]+$/.test(entry.logoAsset))
    problems.push(`logoAsset deve ficar em assets/: ${entry.logoAsset}`);
  return problems;
}

/**
 * Entradas de exemplo — fixture fictícia, NÃO publicável.
 * Ao cadastrar uma instituição real: copie o objeto, ajuste os campos e
 * só então mude status para 'approved' depois da autorização formal.
 */
export const partnerPages: PartnerPage[] = [
  {
    slug: 'entidade-exemplo',
    status: 'draft',
    displayName: 'Instituição Exemplo',
    audienceLabel: 'associados',
    collaborationMode: 'promotion',
    referralAttributionVerified: false,
    contactEnabled: true,
    hasAuthorizedBrandUse: false,
    indexable: false,
  },
];

/** Entradas publicáveis: aprovadas, sem problemas e com slug único. */
export function getPublishablePartners(entries: PartnerPage[] = partnerPages): PartnerPage[] {
  const seen = new Set<string>();
  const publishable: PartnerPage[] = [];
  for (const entry of entries) {
    if (entry.status !== 'approved') continue;
    const problems = partnerProblems(entry);
    if (seen.has(entry.slug)) problems.push('slug duplicado');
    seen.add(entry.slug);
    if (problems.length > 0) {
      throw new Error(
        `Landing de parceiro "${entry.slug}" aprovada, mas inválida:\n- ${problems.join('\n- ')}`,
      );
    }
    publishable.push(entry);
  }
  return publishable;
}
