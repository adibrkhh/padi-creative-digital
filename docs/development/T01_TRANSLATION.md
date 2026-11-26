# T01 — Translation assist (DeepL API Free)

Decision: Adi, 2026-11-26 (`docs/prd/19_FINAL_AUDIT_DECISIONS.md`). Follows
PRD 12/19: AI translation is a draft; a person reviews and publishes.

## What editors see

- **Hero beranda, Karya** — with *Bahasa yang diedit* = Indonesia a short
  hint explains the flow. Switch to English and press **Isi dari versi
  Indonesia (DeepL)**: the English fields that are still empty are filled
  from the *saved* Indonesian version. Nothing is saved: the editor checks
  the text, then presses Simpan Draf or Publikasikan as usual.
- **Media** — **Terjemahkan dari Indonesia** under the alternative text fills
  the English alt text (if empty) from the Indonesian one in the form.
- English already written is never overwritten; links, slugs, years and
  media are never sent to DeepL.

## Rules in code

- `src/server/translation/deepl.ts` — DeepL client (ID → EN-US, free/paid
  endpoint from the key, 15 s timeout, 5,000-character cap, errors mapped to
  Indonesian messages).
- `src/components/content-panel/translate-action.ts` — server actions:
  studio switch on, signed-in active account with *Tulis & ubah konten*;
  reads the saved Indonesian draft server-side; fields only from the
  server-side list `translate-fields.ts`.
- `translate-assist.tsx` — Payload UI field (no database column).

## Setup (Adi, once)

1. Create a **DeepL API Free** account at deepl.com (plan "DeepL API Free";
   DeepL asks for a card to verify identity, the free plan is not charged).
2. In the DeepL account, **API Keys** → copy the key (it ends with `:fx`).
   Store it in the password manager.
3. Vercel → project `padi-creative-digital` → Settings → Environment
   Variables → add `DEEPL_API_KEY`, mark it **Sensitive**, environments
   **Preview** (and Development if used). Do not add it to Production until
   the CMS is activated there.
4. Redeploy the Preview (Deployments → latest → Redeploy).

Without the key the button explains that automatic translation is not
enabled; everything else works.

Free quota: 500,000 characters per month. DeepL may process the submitted
text under its API terms, so only public website copy is sent (never
private notes or personal data).

## Verification (local)

Unit tests `tests/foundation/deepl.test.ts`; browser run against a local
DeepL stub (`DEEPL_API_URL`, tests only): Hero filled in English except the
field already written, links untouched, request format, nothing published,
public site unchanged, Media alt translated, new Karya asks to save first.
