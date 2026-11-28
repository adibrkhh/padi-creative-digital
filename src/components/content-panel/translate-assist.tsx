'use client'

import { useDocumentInfo, useForm, useLocale } from '@payloadcms/ui'
import { useState } from 'react'
import { translateDocumentAction, translateTextAction } from './translate-action'
import type { TranslatableEntity } from './translate-fields'
import { richTextPlain } from '@/domain/content/article'
import { expandFieldPaths, richTextFields, translatableCollections, translatableFields } from './translate-fields'

// T01 translation assist (DeepL). Fills empty English fields in the open form
// from the Indonesian copy; the editor reviews and then saves a draft or
// publishes as usual. Never overwrites English text someone already wrote.
type Props = { entity?: TranslatableEntity; pair?: { from: string; to: string } }

export function TranslateAssist({ entity, pair }: Props) {
  const { id } = useDocumentInfo()
  const locale = useLocale()
  const { dispatchFields, getDataByPath, setModified } = useForm()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'ok' | 'error' | 'info'; text: string } | null>(null)

  const isEmpty = (path: string) => {
    const value = getDataByPath(path)
    if (richTextFields.includes(path)) return !richTextPlain(value)
    return typeof value !== 'string' || !value.trim()
  }

  function fill(values: Record<string, unknown>) {
    const paths = Object.keys(values).filter(isEmpty)
    for (const path of paths) {
      // The rich-text editor only redraws when its initial value changes, so
      // a translated body sets both (the save button still lights up).
      if (richTextFields.includes(path)) dispatchFields({ type: 'UPDATE', path, value: values[path], initialValue: values[path] })
      else dispatchFields({ type: 'UPDATE', path, value: values[path] })
    }
    if (paths.length) setModified(true)
    return paths.length
  }

  async function translate() {
    setBusy(true)
    setMessage(null)
    try {
      if (pair) {
        if (!isEmpty(pair.to)) {
          setMessage({ tone: 'info', text: 'Teks English sudah terisi. Kosongkan dulu jika ingin diterjemahkan ulang.' })
          return
        }
        const source = getDataByPath(pair.from)
        const result = await translateTextAction(typeof source === 'string' ? source : '')
        if (!result.ok) return setMessage({ tone: 'error', text: result.error })
        fill({ [pair.to]: result.values.text })
        setMessage({ tone: 'ok', text: 'Terjemahan diisi. Periksa, lalu simpan.' })
        return
      }
      if (!entity) return
      const paths = expandFieldPaths(translatableFields[entity], (arrayPath) => {
        const rows = getDataByPath(arrayPath)
        return Array.isArray(rows) ? rows.length : 0
      })
      const empty = paths.filter(isEmpty)
      if (!empty.length) {
        setMessage({ tone: 'info', text: 'Semua kolom English sudah terisi. Kosongkan kolom yang ingin diterjemahkan ulang.' })
        return
      }
      const isCollection = (translatableCollections as readonly string[]).includes(entity)
      const result = await translateDocumentAction(entity, isCollection ? (id ?? undefined) : undefined, empty)
      if (!result.ok) return setMessage({ tone: 'error', text: result.error })
      const count = fill(result.values)
      setMessage(count
        ? { tone: 'ok', text: `${count} kolom English diisi dari versi Indonesia. Periksa hasilnya, lalu Simpan Draf atau Publikasikan.` }
        : { tone: 'info', text: 'Tidak ada kolom yang perlu diisi.' })
    } catch {
      setMessage({ tone: 'error', text: 'Terjemahan gagal. Coba lagi.' })
    } finally {
      setBusy(false)
    }
  }

  // Localized copy: translation fills the English version of the form.
  if (entity && locale?.code !== 'en') {
    return (
      <div className="padi-translate">
        <p className="padi-translate-hint">
          <strong>Terjemahan otomatis:</strong> tulis dan simpan versi Indonesia, lalu ubah <em>Bahasa yang diedit</em> (kanan atas) ke English dan tekan <em>Isi dari versi Indonesia</em>.
        </p>
      </div>
    )
  }
  if (entity && (translatableCollections as readonly string[]).includes(entity) && !id) {
    return (
      <div className="padi-translate">
        <p className="padi-translate-hint">Simpan dulu versi Indonesia, lalu gunakan terjemahan otomatis.</p>
      </div>
    )
  }

  return (
    <div className="padi-translate">
      <button type="button" className="btn btn--style-secondary btn--size-small padi-translate-button" onClick={translate} disabled={busy}>
        {busy ? 'Menerjemahkan…' : pair ? 'Terjemahkan dari Indonesia' : 'Isi dari versi Indonesia (DeepL)'}
      </button>
      <p className="padi-translate-hint">
        {pair ? 'Mengisi kolom English dari teks Indonesia di atas.' : 'Mengisi kolom English yang masih kosong.'} Hasil mesin hanya draf: periksa sebelum menyimpan.
      </p>
      {message ? <p className={`padi-translate-message is-${message.tone}`} role="status">{message.text}</p> : null}
    </div>
  )
}
