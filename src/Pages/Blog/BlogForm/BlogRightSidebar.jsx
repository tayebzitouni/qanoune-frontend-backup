import React, { useEffect } from 'react'
import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/Pages/Blog/mapToProps'
import { Formik } from 'formik'
import countries from 'src/utils/countries'
import BlogCategories from './BlogCategories'
import BlogTagCloud from './BlogTagCloud'
import BlogRecentPosts from './BlogRecentPosts'

const BlogRightSidebar = ({
  onFetchBlogs,
  onFetchCategories,
  onFetchTags,
  categories,
  tags,
  pagination,
  handlePageClick,
  blogs,
  searchValue,
  setSearchValue,
}) => {
  const countryOptions = countries.getAllCountries()

  const searchInitialValue = searchValue

  useEffect(() => {
    onFetchCategories()
    onFetchTags()
  }, [onFetchCategories, onFetchTags])

  const handleSearchBlog = (data) => {
    setSearchValue({ ...data })
    handlePageClick({
      selected: 0,
    })
    onFetchBlogs({ ...data, ...pagination, page: 0 })
  }
  const onSelectCategory = (category) => {
    setSearchValue({
      ...pagination,
      ...searchValue,
      page: 0,
      category,
    })
  }

  return (
    <div className='blog-sidebar'>
      <div className='widget sidebar_widget widget_search'>
        <Formik
          initialValues={searchInitialValue}
          onSubmit={(values) => {
            handleSearchBlog(values)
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
                  <i className='ti-search'></i>
                </button>
              </div>
              <div className='form-group search-form'>
                <select
                  type='text'
                  className='form-control select-css'
                  id='country'
                  defaultValue=''
                  name='country'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.country}
                >
                  <option value='' disabled>
                    Pays
                  </option>
                  <option value='all'>Tout</option>
                  <option disabled />
                  {countryOptions.map((country) => (
                    <option key={country.shortCode} value={country.shortCode}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className='form-group search-form'>
                <select
                  className='form-control select-css'
                  name='category'
                  defaultValue=''
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.category || searchValue.category}
                >
                  <option value='' disabled>
                    Categorie
                  </option>
                  <option value='all'>Toutes</option>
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
                <button
                  type='submit'
                  className='btn_hover btn_four btn_max_width'
                >
                  <i className='fa fa-search'></i>
                  Recherche
                </button>
              </div>
            </form>
          )}
        </Formik>
      </div>
      {blogs && blogs.length ? (
        <BlogRecentPosts posts={blogs.slice(0, 3)} />
      ) : null}

      {categories && categories.length ? (
        <BlogCategories categories={categories} onselect={onSelectCategory} />
      ) : null}
      {tags && tags.length ? <BlogTagCloud tags={tags} /> : null}
    </div>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(BlogRightSidebar)
