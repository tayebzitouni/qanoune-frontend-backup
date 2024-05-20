import Link from 'next/link'
import { useRouter } from 'next/router'
import React from 'react'

import { Category } from '@/api/models/category'

type Props = {
  categories: Category[]
}

const BlogCategories = ({ categories }: Props) => {
  const router = useRouter()
  const { query } = router

  return (
    <div className='widget sidebar_widget widget_categorie mt_60'>
      <div className='widget_title'>
        <h3 className='f_p f_size_20 t_color3'>Catégories</h3>
        <div className='border_bottom'></div>
      </div>
      <ul className='list-unstyled'>
        {categories &&
          categories.map((category, index) => (
            <li key={index}>
              <Link
                href={{
                  pathname: router.pathname,
                  query: { ...query, category: category.slug },
                }}
              >
                <a>
                  <span>{category.displayName}</span>
                  <em>({category.contextCount})</em>
                </a>
              </Link>
            </li>
          ))}
      </ul>
    </div>
  )
}

export default BlogCategories
