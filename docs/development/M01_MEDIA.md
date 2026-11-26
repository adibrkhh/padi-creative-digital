# M01 — Logo and media optimization

Status: implemented on `feature/m01-media-optimization`; awaiting Adi's review.
Requested by Adi 2026-11-26 (logo showed only after a refresh; logo size
rules; "shrink uploads like Tokopedia").

## What changes

1. **Publishing shows on the next page load.** Content hooks now expire the
   site cache immediately (`revalidateTag(tag, { expire: 0 })`) instead of
   serving the old page once more while refreshing in the background.
2. **Logo fits any upload.** Fixed height, width follows the logo's shape,
   maximum width (header 36 px medium / 28 px small / 48 px large on
   desktop, smaller on phones; footer 48 px). Site settings get *Ukuran logo
   di header* (Kecil / Sedang / Besar; Besar suits square logos).
   Media get *Pangkas ruang kosong di tepi (untuk logo)*: when ticked, empty
   or transparent edges are trimmed on upload (sharp, PNG/JPEG/WebP only).
   A logo with a white background (e.g. JPG) still shows a white box on the
   dark theme: use a transparent PNG/SVG or the dark-theme logo.
3. **Uploads are optimized.**
   - In the browser, before upload (file picker and drag-and-drop): photos
     (JPEG/PNG/WebP) above 1 MB are resized to at most 2560 px on the long
     side and converted to WebP at high quality; the editor sees
     "Foto diperkecil otomatis: 8,2 MB → 640 KB". Originals above 25 MB are
     refused. Other files (video, GIF, SVG) above 4 MB are refused with an
     explanation, because one upload request on Vercel is limited to about
     4.5 MB.
   - On the server: originals capped at 2560 px; WebP versions `thumbnail`
     (480 px, panel) and `card` (1280 px, project cards and the studio
     portrait) are generated and stored in R2 next to the original.

## Known limit and next option

Videos larger than 4 MB cannot be uploaded through Vercel. If longer hero
videos are needed, the next step is direct browser-to-R2 uploads
(`clientUploads` in the storage plugin), which also needs a CORS rule on the
R2 bucket (Cloudflare dashboard, Adi). Not part of M01.

## Code

`src/collections/Media.ts` (trim hook, resize, image sizes),
`src/payload.config.ts` (`sharp`, now a direct dependency at the version
Next.js already uses), `src/globals/SiteSettings.ts` (`logoSize`),
`src/components/content-panel/upload-optimizer*.ts(x)`,
`src/components/site/brand-mark.tsx` + `globals.css`,
`content/adapters/payload/homepage-mapping.ts` (`cardImage`),
`server/access/content-access.ts` (immediate expiry). Migration
`20261126_032820_m01_media_optimization` (media size columns, trim flag,
logo size; R2 plugin columns kept again).

## Before testing the Preview (Adi)

GitHub → Actions → **Database migration**, branch
`feature/m01-media-optimization`, target `development`: `status`, `migrate`,
`status`.
