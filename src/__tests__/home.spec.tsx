import { queryByAttribute, render } from '@testing-library/react'
import React from 'react'
import { expect, describe, it } from 'vitest'

import Page, { HomeProps } from '../pages/index'

describe('Home page', () => {
  it('renders properly', () => {
    const props: HomeProps = {
      blogList: {
        items: [],
        count: 0,
        pageCount: 0,
      },
      countries: [],
      cities: [],
      professions: [],
      skills: [],
    }

    const getById = queryByAttribute.bind(null, 'id')
    const dom = render(<Page {...props} />)

    expect(getById(dom.container, 'home_search_banner')).toBeTruthy()
    expect(getById(dom.container, 'advantage_section')).toBeTruthy()
    expect(getById(dom.container, 'presentation_section')).toBeTruthy()
    expect(getById(dom.container, 'testimonial_section')).toBeTruthy()
    expect(getById(dom.container, 'action_section')).toBeTruthy()
    expect(getById(dom.container, 'home_blog_section')).toBeTruthy()
  })
})
