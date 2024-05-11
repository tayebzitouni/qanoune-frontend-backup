import React, { useEffect, useRef } from 'react'
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa'
import ReactPaginate from 'react-paginate'

import { Article } from '@/api/models/article'
import { SearchParams, QueryParams } from '@/api/models/filters'
import BlogItem from '@/components/Blog/BlogItem'

interface Props {
  filters: SearchParams<QueryParams>
  setFilters: (filters: SearchParams<QueryParams>) => void
  fetchArticles: (filters: SearchParams<QueryParams>) => void
  articles: Article[]
  totalBlogs: number
}

const ArticleList = ({
  filters,
  setFilters,
  fetchArticles,
  articles,

  totalBlogs,
}: Props) => {
  const pageCount = Math.ceil(totalBlogs / filters.pager.size)
  const myRef = useRef(null)

  const handlePageClick = ({ selected }: { selected: number }) => {
    setFilters({ ...filters, pager: { ...filters.pager, page: selected } })
  }

  useEffect(() => {
    fetchArticles(filters)
  }, [filters])

  return (
    <div ref={myRef}>
      <div className='row'>
        {articles
          ? articles.map((blog: Article, index: number) => (
            <BlogItem
              key={index}
              article={blog}
              className='col-sm-12 col-md-12 col-lg-6'
            />
          ))
          : null}
      </div>
      <ReactPaginate
        previousLabel={<FaArrowLeft />}
        nextLabel={<FaArrowRight />}
        breakLabel={'...'}
        breakClassName={'break-me'}
        pageCount={pageCount}
        forcePage={filters.pager.page > pageCount ? 0 : filters.pager.page}
        marginPagesDisplayed={2}
        pageRangeDisplayed={4}
        onPageChange={(e) => handlePageClick(e)}
        containerClassName={'custom_pagination text-center'}
        activeClassName={'active'}
        disableInitialCallback={true}
      />
    </div>
  )
}

export default ArticleList
