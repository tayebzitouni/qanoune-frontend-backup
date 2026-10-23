import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { cabinetArticlePermissions } from '@/components/Admin/articles'
import { ContentManager } from '@/components/Admin/ContentAdmin'
import RichTextEditor from '@/components/Admin/RichTextEditor'

afterEach(cleanup)

describe('article visual editor', () => {
  it('offers writing and formatting controls without asking for HTML', () => {
    render(<RichTextEditor value='<p>Bonjour</p>' onChange={vi.fn()} />)

    expect(
      screen.getByRole('textbox', { name: 'Contenu de l’article' }),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Gras' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Liste à puces' })).toBeTruthy()
    expect(screen.queryByText(/HTML/i)).toBeNull()
    expect(
      screen.getByRole('textbox', { name: 'Contenu de l’article' }).className,
    ).toContain('min-h-[480px]')
  })

  it('opens the large article form only after the add button is selected', () => {
    render(
      <ContentManager
        noun='Article'
        createLabel='Nouvel article'
        endpoint='articles'
        fields={[]}
        describe={() => ({
          kicker: 'Guide',
          meta: '',
          tone: 'muted',
          badge: 'Brouillon',
          published: false,
        })}
        statusBody={() => ({})}
      />,
    )

    expect(
      screen.queryByRole('textbox', { name: 'Contenu de l’article' }),
    ).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /ajouter un article/i }))
    expect(
      screen.getByRole('textbox', { name: 'Contenu de l’article' }),
    ).toBeTruthy()
    expect(
      screen.getByText('Téléverser l’image depuis votre appareil'),
    ).toBeTruthy()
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
