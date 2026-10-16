/*
 * Getting a person's file into a form the back end accepts.
 *
 * The back end takes PDF, JPEG and PNG, ten megabytes at most. People arrive
 * with whatever their phone or scanner made: WebP from a browser save, HEIC
 * from an iPhone, a 14 MB photo. Refusing those with "format not accepted" is
 * correct and useless, so the browser does the conversion instead: any image it
 * can decode is redrawn as a JPEG at a sensible size. Only what it cannot read
 * (a Word file, a spreadsheet) is refused, and the message says what to do.
 *
 * The decision is a pure function so it is pinned by a test; the canvas work
 * around it is not.
 */

export const MAX_BYTES = 10 * 1024 * 1024
/** Large enough to read a scanned card, small enough to stay under the cap. */
export const MAX_DIMENSION = 2000

export type Plan =
  | { action: 'keep' }
  | { action: 'convert'; name: string }
  | { action: 'reject'; message: string }

const KEEP = ['application/pdf', 'image/jpeg', 'image/png']

const IMAGE_EXTENSIONS = [
  'jpg',
  'jpeg',
  'png',
  'webp',
  'gif',
  'bmp',
  'avif',
  'heic',
  'heif',
]

const extensionOf = (name: string): string =>
  (name.match(/\.([a-z0-9]+)$/i)?.[1] ?? '').toLowerCase()

/** What to do with a chosen file, from its type and name alone. */
export const planUpload = (
  file: { type: string; name: string; size: number },
  options: { pdfAllowed: boolean },
): Plan => {
  const type = file.type.toLowerCase()
  const extension = extensionOf(file.name)
  const base = file.name.replace(/\.[a-z0-9]+$/i, '') || 'image'

  if (type === 'application/pdf' || extension === 'pdf') {
    if (!options.pdfAllowed) {
      return {
        action: 'reject',
        message: 'Choisissez une image (JPEG, PNG, WebP…) et non un PDF.',
      }
    }
    return file.size > MAX_BYTES
      ? {
          action: 'reject',
          message: 'Ce PDF dépasse 10 Mo. Réduisez-le ou envoyez une photo.',
        }
      : { action: 'keep' }
  }

  // HEIC/HEIF carry no reliable type on some systems, so the extension counts.
  const looksLikeImage =
    type.startsWith('image/') || IMAGE_EXTENSIONS.includes(extension)

  if (!looksLikeImage) {
    return {
      action: 'reject',
      message: options.pdfAllowed
        ? 'Format non pris en charge. Envoyez un PDF, une photo ou une image (JPEG, PNG, WebP…). Un document Word ou Excel doit d’abord être enregistré en PDF.'
        : 'Format non pris en charge. Choisissez une image (JPEG, PNG, WebP…).',
    }
  }

  // Already fine: a JPEG or PNG under the cap needs nothing.
  if (KEEP.includes(type) && file.size <= MAX_BYTES) return { action: 'keep' }

  return { action: 'convert', name: `${base}.jpg` }
}

/** Redraw an image as a JPEG within MAX_DIMENSION, in the browser. */
const toJpeg = async (file: File, name: string): Promise<File> => {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(
      'Cette image ne peut pas être lue par votre navigateur. Enregistrez-la en JPEG ou PNG puis réessayez.',
    )
  }

  const scale = Math.min(
    1,
    MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
  )
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(Math.round(bitmap.width * scale), 1)
  canvas.height = Math.max(Math.round(bitmap.height * scale), 1)

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Votre navigateur ne peut pas préparer cette image.')
  }
  // A transparent PNG becomes a JPEG: without a background it would turn black.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.88)
  })
  if (!blob) throw new Error('La conversion de l’image a échoué.')
  if (blob.size > MAX_BYTES) {
    throw new Error('Cette image reste trop lourde (10 Mo maximum).')
  }
  return new File([blob], name, { type: 'image/jpeg' })
}

/**
 * The file to send for the one the person chose: unchanged when the back end
 * would take it, a JPEG when not, and an explained refusal otherwise.
 */
export const prepareUpload = async (
  file: File,
  options: { pdfAllowed: boolean },
): Promise<File> => {
  const plan = planUpload(file, options)
  if (plan.action === 'reject') throw new Error(plan.message)
  if (plan.action === 'keep') return file
  return toJpeg(file, plan.name)
}
