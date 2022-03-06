import React, { useEffect } from 'react'
import { Formik } from 'formik'
import { FaSearch } from 'react-icons/fa'

const BlogSearch = ({
  setFilters,
  fetchCountries,
  filters,
  categories,
  countries,
}) => {
  useEffect(() => {
    fetchCountries()
  }, [])

  return (
    <Formik
      initialValues={{ ...filters }}
      onSubmit={(values) => {
        setFilters({ ...values, page: 0 })
      }}
    >
      {({ values, handleChange, handleBlur, handleSubmit }) => (
        <form onSubmit={handleSubmit} className='blog_search_form'>
          <div className='widget_title'>
            <h3 className='f_p f_size_20 t_color3'>Recherche</h3>
            <div className='border_bottom'></div>
          </div>
          <div className='form-group search-form input-group'>
            <input
              type='text'
              className='form-control widget_input'
              placeholder='Mot clé'
              name='search'
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.search}
            />
            <button type='submit'>
              <FaSearch />
            </button>
          </div>
          <div className='form-group search-form'>
            <select
              type='text'
              className='form-control select-css'
              id='country'
              name='country'
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.country}
            >
              <option value='' disabled hidden>
                Pays
              </option>
              <option value=''>Tout</option>
              {countries.map((country) => (
                <option key={country.shortCode} value={country.shortCode}>
                  {country.displayName}
                </option>
              ))}
            </select>
          </div>
          <div className='form-group search-form'>
            <select
              className='form-control select-css'
              name='category'
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.category}
            >
              <option value='' disabled hidden>
                Categorie
              </option>
              <option value=''>Toutes</option>
              {categories && categories.length
                ? categories.map((category) => (
                    <option value={category.name} key={category.id}>
                      {category.displayName}
                    </option>
                  ))
                : ''}
            </select>
          </div>
          <div className='form-group '>
            <button type='submit' className='btn_hover btn_four btn_max_width'>
              <FaSearch />
              Recherche
            </button>
          </div>
        </form>
      )}
    </Formik>
  )
}
export default BlogSearch
