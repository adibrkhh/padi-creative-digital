// Localized copy that the translation assist may fill (T01). Kept on the
// server side of the action: the browser names an entity, never field paths.
/** Collections (need a saved document id); the rest are globals. */
export const translatableCollections = ['projects', 'testimonials', 'packages', 'articles'] as const
export type TranslatableEntity = 'hero' | 'projects' | 'testimonials' | 'packages' | 'articles' | 'services' | 'process' | 'studio'
/** Rich-text fields: translated text node by text node, structure kept. */
export const richTextFields: readonly string[] = ['body']

export const translatableFields: Record<TranslatableEntity, readonly string[]> = {
  hero: ['kicker', 'heading', 'descriptor', 'primaryCta.label', 'secondaryCta.label'],
  projects: ['title', 'category', 'summary', 'caseStudy.challenge', 'caseStudy.approach', 'caseStudy.solution', 'caseStudy.outcome', 'seo.title', 'seo.description'],
  testimonials: ['quote', 'attribution'],
  packages: ['title', 'summary', 'terms'],
  articles: ['title', 'excerpt', 'seo.title', 'seo.description', 'body'],
  services: ['kicker', 'heading', 'pricingLinkLabel', ...['marketing', 'branding', 'website', 'content'].flatMap((pillar) => [`${pillar}.title`, `${pillar}.summary`])],
  process: ['kicker', 'heading', ...['discover', 'auditStrategy', 'createExecute', 'reviewRefine', 'deliverGrow'].flatMap((step) => [`${step}.title`, `${step}.description`])],
  studio: ['kicker', 'heading', 'intro1', 'intro2', 'adi.description', 'poetrie.description'],
}
