# Brand & Design System

**Approved:** Japanese Editorial Light. Original logo is a black PA brushstroke monogram against a red Enso circle; use the supplied source asset, not AI reconstruction.

## Design tokens (provisional exact hex subject to visual logo audit)
- Paper `#F5F2EB`; ink `#141414`; Enso red `#C92727`; muted gray `#77736E`.
- Dark theme: accessible inverted surfaces while preserving red accent and logo legibility.
- Typography: strong editorial headlines paired with legible modern body face; actual fonts **PENDING** licensing/performance review.
- Generous white space, asymmetric editorial grids, subtle rules, restrained accent, strong image cropping.

## Behaviors
- ID / EN visible in global navigation; default ID; preserve choice and current equivalent route.
- Theme selector Auto / Light / Dark. Auto follows `prefers-color-scheme` changes. Persist manual preference, prevent flash on load.
- Subtle opacity/translate reveal and hover, no decorative excessive scroll effects; respect `prefers-reduced-motion`.
- Phone, tablet and desktop first-class; avoid horizontal overflow and preserve contrast on both themes.

## Acceptance
- No invented/recreated logo; correct asset in all backgrounds.
- Translation and theme switches work across routes; keyboard and screen-reader labels exist.
- WCAG-conscious contrast, visible focus, reduced-motion alternative and no layout shift from fonts/images.

