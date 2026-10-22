import { render, screen } from '@testing-library/react'
import React from 'react'
import { describe, expect, it, vi } from 'vitest'

import { cabinetArticlePermissions } from '@/components/Admin/articles'
import RichTextEditor from '@/components/Admin/RichTextEditor'

describe('article visual editor', () => {
  it('offers writing and formatting controls without asking for HTML', () => {
    render(<RichTextEditor value='<p>Bonjour</p>' onChange={vi.fn()} />)

    expect(
      screen.getByRole('textbox', { name: 'Contenu de l’article' }),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Gras' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Liste à puces' })).toBeTruthy()
    expect(screen.queryByText(/HTML/i)).toBeNull()
  })
})

describe('cabinet article actions', () => {
  it.each(['PENDING', 'REJECTED', 'PUBLISHED', 'ARCHIVED'])(
    'keeps %s articles read-only after submission',
    (status) => {
      const permissions = cabinetArticlePermissions({ status } as never)
      expect(permissions.edit).toBe(false)
      expect(permissions.status).toBe(false)
      expect(permissions.remove).toBe(false)
    },
  )
})
