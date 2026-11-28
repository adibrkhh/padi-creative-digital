import { expect, test } from '@playwright/test'

// P04 (PRD 11/13/17): the contact page, its lead form and the legal pages.
// Browser tests run without a database, so a valid send must end in a clear
// "cannot send here" message, never a false success.
test('contact page explains, validates on the server and keeps what was typed (id)', async ({ page }) => {
  const response = await page.goto('/id/contact')
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1, name: 'Punya ide? Mari wujudkan bersama.' })).toBeVisible()
  await expect(page.locator('main').getByRole('link', { name: 'Kebijakan Privasi' })).toHaveAttribute('href', '/id/privacy')
  await expect(page.locator('.contact-fab')).toHaveCount(0)

  // The checks below need the form to be interactive (hydrated).
  await expect(page.locator('form.contact-form[data-ready="true"]')).toBeVisible()
  await page.getByRole('button', { name: 'Kirim pesan' }).click()
  await expect(page.locator('.contact-form-error')).toHaveText('Ada isian yang perlu diperbaiki.')
  await expect(page.locator('#services-error')).toHaveText('Pilih minimal satu layanan, atau Lainnya.')
  await expect(page.getByLabel('Nama', { exact: true })).toBeFocused()
  await expect(page.getByLabel('Nama', { exact: true })).toHaveAttribute('aria-invalid', 'true')

  // Instant feedback when leaving a field, and it clears once fixed.
  await page.getByLabel('Nama', { exact: true }).fill('B')
  await page.getByLabel('Nama', { exact: true }).blur()
  await expect(page.locator('#name-error')).toHaveText('Nama terlalu singkat.')
  await page.getByLabel('Nama', { exact: true }).fill('Budi Uji')
  await expect(page.locator('#name-error')).toHaveCount(0)
  await page.getByLabel('Nomor WhatsApp / Telepon').fill('12')
  await page.getByLabel('Ceritakan kebutuhan Anda').fill('Butuh website untuk usaha kopi.')
  await page.getByRole('checkbox', { name: 'Pembuatan Website' }).check()
  await page.getByRole('button', { name: 'Kirim pesan' }).click()
  await expect(page.locator('#whatsapp-error')).toContainText('Nomor belum benar')
  await expect(page.getByLabel('Nama', { exact: true })).toHaveValue('Budi Uji')
  await expect(page.getByRole('checkbox', { name: 'Pembuatan Website' })).toBeChecked()

  // Country code picker (Indonesia by default): only the number is typed.
  await expect(page.getByRole('combobox', { name: 'Kode negara' })).toHaveValue('ID')
  // The picker owns the code: a typed +62 or leading 0 is removed, with a note.
  await page.getByLabel('Nomor WhatsApp / Telepon').fill('+62 812 7391 4826')
  await expect(page.getByLabel('Nomor WhatsApp / Telepon')).toHaveValue('812 7391 4826')
  await expect(page.getByText('Kode negara sudah dipilih di kiri')).toBeVisible()
  await page.getByLabel('Nomor WhatsApp / Telepon').fill('0812 7391 4826')
  await expect(page.getByLabel('Nomor WhatsApp / Telepon')).toHaveValue('812 7391 4826')
  await expect(page.getByText('Nomor lengkap: +62 812 7391 4826')).toBeVisible()
  // Made-up numbers are refused.
  await page.getByLabel('Nomor WhatsApp / Telepon').fill('812 3456 7890')
  await page.getByLabel('Nomor WhatsApp / Telepon').blur()
  await expect(page.locator('#whatsapp-error')).toContainText('Nomor belum benar')
  await page.getByLabel('Nomor WhatsApp / Telepon').fill('812 7391 4826')
  await expect(page.locator('#whatsapp-error')).toHaveCount(0)

  // Email typos get a "did you mean" with a one-tap fix.
  await page.getByLabel('Email').fill('budi@gnail.com')
  await page.getByLabel('Email').blur()
  await expect(page.getByText('Mungkin maksud Anda budi@gmail.com?')).toBeVisible()
  await page.getByRole('button', { name: 'Ya, pakai alamat ini' }).click()
  await expect(page.getByLabel('Email')).toHaveValue('budi@gmail.com')
  await page.getByLabel('Email').fill('budi@gmail,com')
  await page.getByLabel('Email').blur()
  await expect(page.locator('#email-error')).toContainText('Alamat email belum benar')
  await page.getByLabel('Email').fill('')
  await page.getByRole('combobox', { name: 'Kode negara' }).selectOption('SG')
  await expect(page.getByText('Nomor lengkap: +65')).toBeVisible()
  await page.getByRole('combobox', { name: 'Kode negara' }).selectOption('ID')
  await page.getByRole('checkbox', { name: /Saya setuju/ }).check()
  await page.waitForTimeout(3100)
  await page.getByRole('button', { name: 'Kirim pesan' }).click()
  await expect(page.locator('.contact-form-error')).toContainText('belum bisa mengirim')
  await expect(page.getByText('Terima kasih')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('the story is optional with a listed service and required with only "Lainnya" (id)', async ({ page }) => {
  await page.goto('/id/contact')
  // The label follows React state: wait until React has hydrated the form (a
  // box ticked earlier is checked natively and React never sees it).
  await expect(page.locator('form.contact-form[data-ready="true"]')).toBeVisible()
  const story = page.locator('label[for="contact-message"]')
  await page.getByRole('checkbox', { name: 'Lainnya' }).check()
  await expect(story).not.toContainText('opsional')
  await expect(page.getByText('Wajib diisi karena Anda memilih Lainnya.')).toBeVisible()
  await page.getByRole('checkbox', { name: 'Desain Kreatif & Branding' }).check()
  await expect(story).toContainText('opsional')
})

test('contact form is labelled in English (en)', async ({ page }) => {
  await page.goto('/en/contact')
  await expect(page.getByRole('heading', { level: 1, name: "Have an idea? Let's make it real." })).toBeVisible()
  for (const label of ['Name', 'WhatsApp / phone number']) await expect(page.getByLabel(label, { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
})

test('privacy and terms pages exist in both languages and are marked as drafts', async ({ page }) => {
  for (const [path, title] of [['/id/privacy', 'Kebijakan Privasi'], ['/en/privacy', 'Privacy Policy'], ['/id/terms', 'Syarat & Ketentuan'], ['/en/terms', 'Terms & Conditions']] as const) {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByRole('note')).toContainText(/DRAF|DRAFT/)
  }
})
