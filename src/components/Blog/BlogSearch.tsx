import { Formik } from 'formik'
import { useRouter } from 'next/router'
import { FaSearch } from 'react-icons/fa'

import { ArticleSearch } from '@/api/models/article'
import { Category } from '@/api/models/category'
import { FlatCountry } from '@/api/models/common'

type Props = {
  categories: Category[]
  countries: FlatCountry[]
}

const BlogSearch = ({
  categories = [],
  countries,
}: Props) => {

  const router = useRouter()
  const { query } = router
  const filters: ArticleSearch = {}

  for (const key of ['name', 'country', 'category']) {
    if (key in query) {
      filters[key] = query[key]
    }
  }

  return (
    <Formik
      initialValues={{ ...filters }}
      onSubmit={(values) => {
        // filter out `ALL`
        const filtered = {}
        for(const key in values) {
          if(values[key] !== `ALL`){
            filtered[key] == values[key]
          }
        }
        const full = { ...query,  ...filtered, page: 1 }
        router.push({
          pathname: router.pathname,
          query: full,
        })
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
              name='name'
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.name}
            />
            <button type='submit'>
              <FaSearch />
            </button>
          </div>
          <div className='form-group search-form'>
            <select
              className='form-control select-css'
              id='country'
              name='country'
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.country}
            >
              <option  value='' disabled hidden>
                Pays
              </option>
              <option value='ALL'>Tout</option>
              {countries.map((country) => (
                <option key={country.slug} value={country.slug}>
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
              <option selected value='' disabled hidden>
                Categorie
              </option>
              <option value=''>Toutes</option>
              {categories && categories.length
                ? categories.map((category) => (
                    <option value={category.slug} key={category.id}>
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
