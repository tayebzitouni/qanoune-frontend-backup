import { describe, expect, it } from 'vitest'

import { MAX_BYTES, planUpload } from '@/components/Space/imageFile'

const file = (name: string, type: string, size = 1000) => ({
  name,
  type,
  size,
})

describe('planUpload', () => {
  it('keeps a PDF, JPEG or PNG the back end already accepts', () => {
    expect(
      planUpload(file('cni.pdf', 'application/pdf'), { pdfAllowed: true }),
    ).toEqual({ action: 'keep' })
    expect(
      planUpload(file('a.jpg', 'image/jpeg'), { pdfAllowed: true }),
    ).toEqual({ action: 'keep' })
    expect(
      planUpload(file('a.png', 'image/png'), { pdfAllowed: false }),
    ).toEqual({ action: 'keep' })
  })

  it('converts the formats people actually have to a JPEG, keeping the name', () => {
    expect(
      planUpload(file('photo.webp', 'image/webp'), { pdfAllowed: true }),
    ).toEqual({ action: 'convert', name: 'photo.jpg' })
    expect(planUpload(file('IMG_0001.HEIC', ''), { pdfAllowed: true })).toEqual(
      { action: 'convert', name: 'IMG_0001.jpg' },
    )
  })

  it('converts a photo that is over the size cap instead of refusing it', () => {
    expect(
      planUpload(file('scan.jpg', 'image/jpeg', MAX_BYTES + 1), {
        pdfAllowed: true,
      }),
    ).toEqual({ action: 'convert', name: 'scan.jpg' })
  })

  it('refuses what a browser cannot turn into an image, and says what to do', () => {
    const word = planUpload(
      file(
        'cv.docx',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ),
      { pdfAllowed: true },
    )
    expect(word.action).toBe('reject')
    expect(word.action === 'reject' && word.message).toContain('PDF')
  })

  it('refuses a PDF for a photo, and an oversized PDF anywhere', () => {
    expect(
      planUpload(file('a.pdf', 'application/pdf'), { pdfAllowed: false })
        .action,
    ).toBe('reject')
    expect(
      planUpload(file('big.pdf', 'application/pdf', MAX_BYTES + 1), {
        pdfAllowed: true,
      }).action,
    ).toBe('reject')
  })
})
