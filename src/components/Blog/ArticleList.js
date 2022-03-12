import React, { useEffect, useRef } from 'react'
import BlogItem from 'src/components/Blog/BlogItem'
import ReactPaginate from 'react-paginate'
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa'

const ArticleList = ({
  filters,
  setFilters,
  fetchArticles,
  articles,
  totalBlogs,
}) => {
  const pageCount = Math.ceil(totalBlogs / filters.pageSize)
  const myRef = useRef(null)

  const handlePageClick = ({ selected }) => {
    setFilters({ ...filters, page: selected })
  }

  useEffect(() => {
    fetchArticles(filters)
    myRef.current.scrollIntoView()
    // FOR PRERENDER.IO
    window.prerenderReady = true
  }, [filters])

  return (
    <div ref={myRef}>
      <div className='row'>
        {articles
          ? articles.map((blog, index) => (
              <BlogItem
                id={blog.slug}
                key={index}
                slug={blog.slug}
                image={blog.imageUrl}
                title={blog.title}
                description={blog.subtitle}
                publishedAt={blog.publishedAt}
                adminName='Admin'
                comments={`${blog.comments.length} Comments`}
                country={blog.country}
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
        forcePage={filters.page}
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
