import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  describeArticle,
  cabinetArticlePermissions,
} from '@/components/Admin/articles'
import type { ContentItem } from '@/components/Admin/ContentAdmin'
import ArticleRows from '@/components/EspacePro/ArticleRows'

const item = (over: Partial<ContentItem> = {}): ContentItem => ({
  id: 'a1',
  title: 'La transformation numérique, un vecteur d’innovation juridique',
  createdAt: '2023-01-12T10:00:00Z',
  status: 'PUBLISHED',
  comments: [
    { status: 'published' },
    { status: 'published' },
    { status: 'hidden' },
  ],
  ...over,
})

const renderRows = (
  items: ContentItem[],
  onEdit = vi.fn(),
  onCreate = vi.fn(),
) =>
  render(
    <ArticleRows
      items={items}
      loading={false}
      describe={describeArticle}
      allowed={cabinetArticlePermissions}
      onEdit={onEdit}
      onCreate={onCreate}
      createLabel='Rédiger un nouvel article'
    />,
  )

describe('Mes articles', () => {
  afterEach(cleanup)

  it('shows the date, the visible comments only, and the title', () => {
    renderRows([item()])
    expect(screen.getByText('12 janvier 2023')).toBeTruthy()
    expect(screen.getByText(/2 commentaires/)).toBeTruthy()
    expect(screen.getByText(/La transformation numérique/)).toBeTruthy()
  })

  it('reads one comment in the singular, none as zero', () => {
    renderRows([
      item({ id: 'a', comments: [{ status: 'published' }] }),
      item({ id: 'b', comments: [] }),
    ])
    expect(screen.getByText(/^1 commentaire$/)).toBeTruthy()
    expect(screen.getByText(/^0 commentaire$/)).toBeTruthy()
  })

  it('says Publiée for an online article and Hors ligne for an archived one', () => {
    renderRows([
      item({ id: 'a', status: 'PUBLISHED' }),
      item({ id: 'b', status: 'ARCHIVED' }),
    ])
    expect(screen.getByText('Publiée')).toBeTruthy()
    expect(screen.getByText('Hors ligne')).toBeTruthy()
  })

  it('locks the edit button once the team has the article, and says why', () => {
    const onEdit = vi.fn()
    renderRows([item({ status: 'PENDING' })], onEdit)
    const edit = screen.getByRole('button', {
      name: /ne peut plus être modifié/,
    })
    expect((edit as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(edit)
    expect(onEdit).not.toHaveBeenCalled()
    expect(screen.getByText(/En relecture par l’équipe/)).toBeTruthy()
  })

  it('opens the writing form from the pink bar', () => {
    const onCreate = vi.fn()
    renderRows([], vi.fn(), onCreate)
    fireEvent.click(
      screen.getByRole('button', { name: 'Rédiger un nouvel article' }),
    )
    expect(onCreate).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Aucun article pour le moment')).toBeTruthy()
  })
})
