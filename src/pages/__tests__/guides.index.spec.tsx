import { render, screen } from '@testing-library/react'
import React from 'react'
import { describe, expect, it, vi } from 'vitest'

import articleFactory from '@/api/factories/articleFactory'

import Page, { GuideProps } from '../guides/index'

vi.mock('next/router', () => vi.importActual('next-router-mock'))

describe('Guides page', () => {
  it('renders properly', () => {
    const props: GuideProps = {
      results: {
        items: articleFactory.buildList(3),
        count: 10,
        pageCount: 10,
      },
      countries: [],
      categories: [],
      tags: [],
      url: '',
    }
    render(<Page {...props} />)

    expect(screen.getByText('Qanoune.com')).toBeTruthy()
  })
})
