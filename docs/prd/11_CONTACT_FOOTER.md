# Contact CTA & Complete Studio Footer

## Contact
Homepage CTA `Punya ide? Mari wujudkan bersama.` / `Have an idea? Let's make it real.`; dual entry via protected lead form and direct WhatsApp link, plus dedicated `/contact`. Reuse the same shared lead intake service used by Pricing form to prevent duplicate pipelines.

## Complete Studio Footer
Approved logo/brand description, navigation, service shortcuts, contact methods, social accounts (only verified), Privacy Policy, Terms & Conditions, copyright year and Back to Top. Responsive editorial hierarchy and accessible link names.

## Localized copy (drafts 2026-11-25, client-focused ID; pending Adi's review)
- Contact CTA: kicker EN `Contact` / ID `Hubungi Kami`; heading per above; body EN `Tell us what your business needs. We'll get back to you and help you choose the right next step.` / ID `Ceritakan kebutuhan bisnis Anda. Kami akan membalas dan membantu menentukan langkah yang paling tepat.`; button EN `Discuss a Project` / ID `Diskusikan Proyek` → `/{locale}/contact`. No response time is promised until approved.
- Footer: description = approved Hero descriptor (PRD 03); column headings EN `Explore`, `Services`, `Contact`, `Social` / ID `Jelajahi`, `Layanan`, `Kontak`, `Media Sosial`; contact page link EN `Contact us` / ID `Hubungi Kami`; service shortcuts = the four PRD 05 pillars → `/{locale}/pricing#{pillar}` (PRD 09 anchors); legal EN `Privacy Policy`, `Terms & Conditions` / ID `Kebijakan Privasi`, `Syarat & Ketentuan` → `/{locale}/privacy`, `/{locale}/terms`; copyright EN `© {year} PAdi Creative Digital. All rights reserved.` / ID `© {year} PAdi Creative Digital. Hak cipta dilindungi.`; EN `Back to top` / ID `Kembali ke atas`.
- Until approved: no email, WhatsApp number or social account is shown or linked. Development/staging show plain-text PENDING items (never links); Production omits them and hides the Social column. The approved logo is not supplied, so the footer uses the same `PAdi` text wordmark as the header.
- Launch gate: `/contact`, `/privacy` and `/terms` (P04) must exist before Production launch so footer links are not dead.

## Acceptance
- Contact form creates one validated CRM lead with appropriate origin tag; WhatsApp contact opens only when approved number is configured.
- Footer contains no dead placeholder links in production; responsive and bilingual.

