'use client'

import { TextField, UploadField, useFormFields } from '@payloadcms/ui'
import type { TextFieldClientComponent, UploadFieldClientComponent } from 'payload'

// P08 (Adi, 2026-12-11: "saat memilih jenis karya agak delay"). Payload
// evaluates `admin.condition` on the server, so the Video field and the
// full-video link only appeared or disappeared after a form-state round
// trip (about 0.3 s locally, longer on Vercel). These wrappers read the
// chosen format from the client form state instead, so the fields follow
// the choice at once. They render Payload's own fields unchanged.

function useFormat() {
  const format = useFormFields(([fields]) => fields.format?.value as string | null | undefined)
  const hasVideo = useFormFields(([fields]) => Boolean(fields.video?.value))
  return { format, hasVideo }
}

/** Hidden for photos and designs, unless a video was already chosen. */
export const VideoUploadField: UploadFieldClientComponent = (props) => {
  const { format, hasVideo } = useFormat()
  if ((format === 'photo' || format === 'design') && !hasVideo) return null
  return <UploadField {...props} />
}

/** Shown for video works, or whenever a video is chosen. */
export const FullVideoUrlField: TextFieldClientComponent = (props) => {
  const { format, hasVideo } = useFormat()
  if (format !== 'video' && !hasVideo) return null
  return <TextField {...props} />
}
