import React, { useEffect } from 'react'

const BlogCategories = ({
  categories,
  fetchCategories,
  setFilters,
  filters,
}) => {
  useEffect(() => {
    fetchCategories()
  }, [])

  const onSelect = (category) => {
    setFilters({ ...filters, category, page: 0 })
  }

  return (
    <div className='widget sidebar_widget widget_categorie mt_60'>
      <div className='widget_title'>
        <h3 className='f_p f_size_20 t_color3'>Catégories</h3>
        <div className='border_bottom'></div>
      </div>
      <ul className='list-unstyled'>
        {categories && categories.length
          ? categories.map((category, index) => (
              <li key={index}>
                <a
                  className='pointer'
                  data-category={category.name}
                  onClick={(event) => {
                    onSelect(event.currentTarget.dataset.category)
                  }}
                >
                  <span>{category.displayName}</span>
                  <em>({category.articlesCount})</em>
                </a>
              </li>
            ))
          : ''}
      </ul>
    </div>
  )
}

export default BlogCategories
