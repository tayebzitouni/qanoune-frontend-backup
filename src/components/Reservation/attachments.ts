/**
 * Client-side attachment limits.
 *
 * Deliberately the same numbers the back end enforces in
 * `features/appointments/attachment.rules.ts`. The server stays the authority —
 * these exist so a 40 Mo file is refused before it is uploaded rather than after,
 * and so the message names the actual limit instead of "upload failed".
 */

export const MAX_ATTACHMENTS = 5
export const MAX_ATTACHMENT_MB = 10
export const MAX_ATTACHMENT_BYTES = MAX_ATTACHMENT_MB * 1024 * 1024

export const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png']

/** Why this selection cannot be sent, or null when it can. */
export const rejectFiles = (files: File[]): string | null => {
  if (files.length > MAX_ATTACHMENTS) {
    return `Vous ne pouvez joindre que ${MAX_ATTACHMENTS} fichiers`
  }

  const wrongType = files.find((f) => !ALLOWED_TYPES.includes(f.type))
  if (wrongType) {
    return `« ${wrongType.name} » n’est pas accepté. Formats : PDF, JPEG, PNG`
  }

  const empty = files.find((f) => f.size === 0)
  if (empty) {
    return `« ${empty.name} » est vide : choisissez un autre fichier`
  }

  const tooBig = files.find((f) => f.size > MAX_ATTACHMENT_BYTES)
  if (tooBig) {
    return `« ${tooBig.name} » dépasse ${MAX_ATTACHMENT_MB} Mo`
  }

  return null
}

const megabytes = (bytes: number): string =>
  `${(bytes / (1024 * 1024)).toFixed(1)} Mo`

/** 'contrat.pdf (0,4 Mo), photo.jpg (1,2 Mo)' */
export const sizeLabel = megabytes

export const describeFiles = (files: File[]): string =>
  files.map((f) => `${f.name} (${megabytes(f.size)})`).join(', ')
