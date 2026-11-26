// Localized copy that the translation assist may fill (T01). Kept on the
// server side of the action: the browser names an entity, never field paths.
export type TranslatableEntity = 'hero' | 'projects'

export const translatableFields: Record<TranslatableEntity, readonly string[]> = {
  hero: ['kicker', 'heading', 'descriptor', 'primaryCta.label', 'secondaryCta.label'],
  projects: ['title', 'category', 'summary'],
}
