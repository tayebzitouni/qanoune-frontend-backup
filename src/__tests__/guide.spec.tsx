import { render, queryByAttribute } from '@testing-library/react'
import React from 'react'
import { describe, expect, it } from 'vitest'

import articleFactory from '@/api/factories/articleFactory'

import Page, { GuideProps } from '../pages/guides/index'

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
    const getById = queryByAttribute.bind(null, 'id')
    const dom = render(<Page {...props} />)

    expect(getById(dom.container, 'guide_juridique')).toBeTruthy()
  })
})
