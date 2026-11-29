// Social platforms used by Site settings, the Studio people list and project
// links. Kept here (no Payload import) so public pages can use the labels.
export const socialPlatforms = ['instagram', 'linkedin', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads'] as const
export type SocialPlatform = (typeof socialPlatforms)[number]

export const socialLabels: Record<SocialPlatform, string> = {
  instagram: 'Instagram', linkedin: 'LinkedIn', tiktok: 'TikTok', facebook: 'Facebook', youtube: 'YouTube', behance: 'Behance', dribbble: 'Dribbble', x: 'X', threads: 'Threads',
}

export const isSocialPlatform = (value: unknown): value is SocialPlatform => (socialPlatforms as readonly unknown[]).includes(value)
