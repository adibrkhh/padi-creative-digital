# Hero — Editorial Typography + Visual Gallery

**Approved:** Editorial hero; balanced logo and headline; ID `Ide kreatif. Dampak nyata.` / EN `Creative ideas. Real impact.`

Note (2026-11-24): the "Featured Gallery" named in the project handover brief is this Hero visual gallery.

## Layout
- Editorial heading and restrained studio descriptor; logo integrated visually without overwhelming the headline.
- Three independently chosen image or video assets via CMS; desktop gallery composition, mobile swipeable gallery with indicators and accessible previous/next.
- Dual CTA: `Jelajahi Karya` → `/work`; `Diskusikan Proyek` → contact section or contact page. EN equivalents required.
- Minimal Editorial Motion: short reveal, gallery hover and no intrusive autoplay with sound.

## Localized copy (2026-11-24)
- Headline and Indonesian CTAs: PRD source above.
- English CTAs approved by Adi on 2026-11-24: `Explore Our Work` → `/work`; `Discuss a Project` → `/contact`.
- Studio descriptor (approved 2026-11-24; ID revised the same day for natural reading, and again 2026-11-25: "independen" dropped as it reads as a literal translation; "berkembang di dunia digital" replaces "berkembang secara digital"): ID `Kami adalah studio kreatif yang memadukan strategi, desain, dan teknologi untuk membantu bisnis Anda berkembang di dunia digital.` / EN `An independent creative digital studio for strategy, design and digital growth.` Kicker EN `Creative Digital Studio` / ID `Studio Kreatif Digital`.
- The approved logo is not supplied; the Hero renders no logo until the source asset exists (no reconstruction).
- Development/staging use three labeled DEMO placeholder media (PRD 19 seed plan); they are withheld from Production builds (`VERCEL_ENV=production` or `APP_ENV=production`). Adi decided (2026-11-24) the placeholder files may remain in `public/`.

## CMS fields
Localized heading/subheading/CTA labels; media slots 1–3 (reference, type, alt text/poster, focal crop, ordering), publish controls. Validate media type and required alt text.

## Acceptance
- All three slots render media chosen from CMS without code change.
- Desktop and mobile composition remain balanced; swipe works by touch and keyboard-equivalent controls.
- Motion respects reduced-motion; video previews are muted, accessible and performant.

