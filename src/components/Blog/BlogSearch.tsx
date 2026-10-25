import { Field, Form, Formik } from 'formik'
import { useRouter } from 'next/router'
import React, { useEffect, useRef } from 'react'
import { FaSearch, FaTimes } from 'react-icons/fa'

import { Category } from '@/api/models/category'
import { FlatCountry } from '@/api/models/common'

import {
  clearedSearchQuery,
  differsFromQuery,
  hasActiveFilters,
  nextSearchQuery,
  SearchValues,
  searchValuesFromQuery,
} from './blogSearchQuery'

type Props = {
  categories: Category[]
  countries: FlatCountry[]
}

/** How long typing has to pause before the list follows it. */
const TYPING_PAUSE_MS = 500

/** Keeps the page where it is: the list changes, the visitor does not jump. */
const NAVIGATION = { scroll: false } as const

const BlogSearch = ({ categories, countries }: Props) => {
  const router = useRouter()
  const { query } = router
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (typing.current) clearTimeout(typing.current)
    },
    [],
  )

  // The answers live in the address: applying them rewrites it, and the list is
  // read again from there.
  const apply = (values: Partial<SearchValues>) => {
    if (typing.current) clearTimeout(typing.current)
    if (!differsFromQuery(query, values)) return
    router.push(
      { pathname: router.pathname, query: nextSearchQuery(query, values) },
      undefined,
      NAVIGATION,
    )
  }

  const reset = () => {
    if (typing.current) clearTimeout(typing.current)
    router.push(
      { pathname: router.pathname, query: clearedSearchQuery(query) },
      undefined,
      NAVIGATION,
    )
  }

  return (
    <Formik
      enableReinitialize
      initialValues={searchValuesFromQuery(query)}
      onSubmit={(values) => apply(values)}
    >
      {({ values, setFieldValue }) => (
        <Form className='blog_search_form'>
          <div className='widget_title'>
            <h3 className='f_p f_size_20 t_color3'>Recherche</h3>
            <div className='border_bottom'></div>
          </div>
          <div className='form-group search-form input-group'>
            <Field
              type='text'
              className='form-control widget_input'
              placeholder='Mot clé'
              name='name'
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                const name = event.target.value
                setFieldValue('name', name)
                // The list follows the typing once it pauses, as well as on Enter.
                if (typing.current) clearTimeout(typing.current)
                typing.current = setTimeout(
                  () => apply({ ...values, name }),
                  TYPING_PAUSE_MS,
                )
              }}
            />
            <button type='submit' aria-label='Rechercher'>
              <FaSearch />
            </button>
          </div>
          <div className='form-group search-form'>
            <Field
              as='select'
              className='form-control select-css'
              id='country'
              name='country'
              onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                const country = event.target.value
                setFieldValue('country', country)
                apply({ ...values, country })
              }}
            >
              <option value='' disabled hidden key='country-title'>
                Pays
              </option>
              <option value='ALL' key='country-all'>
                Tout
              </option>
              {countries.map((country) => (
                <option key={country.slug} value={country.slug}>
                  {country.displayName}
                </option>
              ))}
            </Field>
          </div>

          <div className='form-group search-form'>
            <Field
              as='select'
              className='form-control select-css'
              name='category'
              onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                const category = event.target.value
                setFieldValue('category', category)
                apply({ ...values, category })
              }}
            >
              <option value='' disabled hidden key='category-title'>
                Categorie
              </option>
              <option value='ALL' key='category-all'>
                Toutes
              </option>
              {categories.map((category) => (
                <option value={category.slug} key={category.slug}>
                  {category.displayName}
                </option>
              ))}
            </Field>
          </div>
          <div className='form-group '>
            <button type='submit' className='btn_hover btn_four btn_max_width'>
              <FaSearch />
              &nbsp; Recherche
            </button>
          </div>
          {hasActiveFilters(query) && (
            <div className='form-group text-center'>
              <button
                type='button'
                className='guide_reset'
                onClick={reset}
                style={{
                  background: 'none',
                  border: 0,
                  padding: 0,
                  color: 'inherit',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
              >
                <FaTimes /> Effacer les filtres
              </button>
            </div>
          )}
        </Form>
      )}
    </Formik>
  )
}
export default BlogSearch
