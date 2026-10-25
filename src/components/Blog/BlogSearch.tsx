import { Field, Form, Formik } from 'formik'
import { useRouter } from 'next/router'
import React from 'react'
import { FaSearch } from 'react-icons/fa'

import { Category } from '@/api/models/category'
import { FlatCountry } from '@/api/models/common'

import {
  nextSearchQuery,
  SearchValues,
  searchValuesFromQuery,
} from './blogSearchQuery'

type Props = {
  categories: Category[]
  countries: FlatCountry[]
}

const BlogSearch = ({ categories, countries }: Props) => {
  const router = useRouter()
  const { query } = router

  // The answers live in the address: submitting rewrites it, and the list is read
  // again from there.
  const handleSubmit = (values: SearchValues) => {
    router.push({
      pathname: router.pathname,
      query: nextSearchQuery(query, values),
    })
  }

  return (
    <Formik
      enableReinitialize
      initialValues={searchValuesFromQuery(query)}
      onSubmit={handleSubmit}
    >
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
          />
          <button type='submit'>
            <FaSearch />
          </button>
        </div>
        <div className='form-group search-form'>
          <Field
            as='select'
            className='form-control select-css'
            id='country'
            name='country'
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
      </Form>
    </Formik>
  )
}
export default BlogSearch
