# P05 — Project video from YouTube/Vimeo and social links (PREVIEW)

Status: **preview only** (Adi, 2026-11-29: "berupa preview dulu; jika tidak
cocok, rollback ke konsep sebelumnya"). PR not to be merged until Adi
accepts it.

## What

- **Karya → "Video karya" (one choice, Adi: "lebih simple, seperti
  pilihan"):** *Tanpa video* / *Upload video* (the file field) / *Link
  YouTube / Vimeo* (the address, with a closed "Putar sebagian saja"
  section for *Dari* / *Sampai*). Only the chosen option's fields show and
  only the chosen source is used on the website. Projects saved before keep
  their uploaded video (migration p05b sets the choice from the data).
  Invalid addresses, an empty link and an end before the start are refused.
- **Karya → "Tautan media sosial (opsional)"** (closed section): up to 3
  posts (Instagram, TikTok, Facebook, LinkedIn, YouTube, Behance, Dribbble,
  X, Threads).
- **Project page:** the video takes the lead place, behind the project's
  own *Gambar utama* with a play button and the clip length. Nothing is
  loaded from YouTube/Vimeo until the visitor presses play; then the player
  appears in place (YouTube privacy-enhanced `youtube-nocookie.com`,
  `rel=0`, start/end; Vimeo `dnt=1`, start only). "Tonton versi lengkap di
  YouTube ↗" links to the original. Social posts show as "Lihat karya ini
  di: [Instagram ↗] …" buttons (new tab).
- Cards, Selected Works and Hero are unchanged (own images/MP4).
- CSP `frame-src` allows only `www.youtube-nocookie.com` and
  `player.vimeo.com`. Privacy page (draft) mentions videos load after play.

## Code

`src/domain/content/video-link.ts` (parsing, times, player URLs; tested),
`src/domain/content/social-platforms.ts` (shared platform list),
`src/collections/Projects.ts`, `src/components/work/external-video.tsx`,
`src/app/(frontend)/[locale]/work/[slug]/page.tsx`, `globals.css`,
`src/lib/security/csp.ts`, `src/lib/i18n/{work,legal}.ts`,
migrations `20261129_160841_p05_project_external_video` and
`20261129_164204_p05b_project_video_source`.

## Trying the preview

1. GitHub → Actions → **Database migration** → branch
   `feature/project-external-video`, target `development`, `migrate`.
   (Adds empty columns/tables only; other previews keep working.)
2. Open the PR's Vercel Preview → studio → Karya → a project → fill the
   video address (and times), publish, open the project page.

## Rollback if not accepted

1. GitHub → Actions → **Database migration** → same branch, target
   `development`, command **`down`**, then **`status`**. `down` undoes the
   last *batch*: if both P05 migrations were applied in one run, one `down`
   removes both; if `status` still lists a `p05` migration as applied, run
   `down` once more. Video addresses and the choice are lost; uploaded
   videos stay in Media.
2. Close the PR. `main` never contained the change.

## Checks (2026-11-29)

Unit 269/269 (video links, mapping incl. the choice, CSP); Payload/access/CRM integration
54/54; PostgreSQL lifecycle with 23 migrations incl. rollback and re-apply;
browser suite 212 passed / 10 skipped (includes: nothing from YouTube before
play, player URL with the cut, links, axe WCAG in both themes); production
smoke 212 passed / 10 skipped; production build with the CMS: invalid
address and reversed times refused, video and Instagram link shown, CSP
header as expected; the panel shows only the chosen option's fields (screenshots), and the p05b data fill maps a link to "link" and an uploaded video to "upload".
