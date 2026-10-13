import { describe, expect, it } from 'vitest'

import validationSchema from '@/components/SignupForm/validationSchema'

describe('professional signup legal consents', () => {
  for (const field of ['acceptCgu', 'acceptCgv', 'acceptCharter']) {
    it(`requires ${field} independently`, async () => {
      await expect(
        validationSchema.validateAt(field, { [field]: false }),
      ).rejects.toBeTruthy()
      await expect(
        validationSchema.validateAt(field, { [field]: true }),
      ).resolves.toBe(true)
    })
  }
})
