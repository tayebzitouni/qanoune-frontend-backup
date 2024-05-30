import { render, screen } from '@testing-library/react'
import React from 'react'
import { expect, describe, it } from 'vitest'

import Home, { HomeProps } from '../index'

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

    render(<Home {...props} />)

    expect(screen.getByText('Qanoune.com')).toBeTruthy()
  })
})
