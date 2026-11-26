// Localized copy that the translation assist may fill (T01). Kept on the
// server side of the action: the browser names an entity, never field paths.
export type TranslatableEntity = 'hero' | 'projects' | 'services' | 'process' | 'studio'

export const translatableFields: Record<TranslatableEntity, readonly string[]> = {
  hero: ['kicker', 'heading', 'descriptor', 'primaryCta.label', 'secondaryCta.label'],
  projects: ['title', 'category', 'summary'],
  services: ['kicker', 'heading', 'pricingLinkLabel', ...['marketing', 'branding', 'website', 'content'].flatMap((pillar) => [`${pillar}.title`, `${pillar}.summary`])],
  process: ['kicker', 'heading', ...['discover', 'auditStrategy', 'createExecute', 'reviewRefine', 'deliverGrow'].flatMap((step) => [`${step}.title`, `${step}.description`])],
  studio: ['kicker', 'heading', 'intro1', 'intro2', 'adi.description', 'poetrie.description'],
}
