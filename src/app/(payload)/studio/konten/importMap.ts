import { BackToStudio, ContentPanelIcon, ContentPanelLogo } from '@/components/content-panel/brand'
import type { ImportMap } from 'payload'

// Custom admin components (C01). Keys match the paths in payload.config.ts.
export const importMap: ImportMap = {
  '@/components/content-panel/brand#ContentPanelLogo': ContentPanelLogo,
  '@/components/content-panel/brand#ContentPanelIcon': ContentPanelIcon,
  '@/components/content-panel/brand#BackToStudio': BackToStudio,
}
