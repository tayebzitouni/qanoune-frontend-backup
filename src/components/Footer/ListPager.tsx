import { useRouter } from 'next/router'
import React from 'react'
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa'
import ReactPaginate from 'react-paginate'

import { Pager } from '@/api/models/filters'
import { DEFAULT_PAGE_SIZE } from '@/utils'

type Props = {
  itemCount: number
}
const ListPager = (props: Props) => {
  const { itemCount: totalCount } = props
  const router = useRouter()
  const { query } = router
  const pager: Pager = {
    size: DEFAULT_PAGE_SIZE,
  }

  for (const key of ['page', 'size', 'orderBy', 'order']) {
    if (key in query) {
      if (['page', 'size'].includes(key)) {
        pager[key] = parseInt(query[key] as string)
      } else {
        pager[key] = query[key]
      }
    }
  }
  if (!pager.page) {
    pager.page = 1
  }
  const pageCount = Math.ceil(totalCount / pager.size)

  // One page or none: there is nothing to page through.
  if (pageCount <= 1) return null

  const handlePageClick = ({ selected }) => {
    const full = { ...query, page: selected + 1 }
    router.push({
      pathname: router.pathname,
      query: full,
    })
  }

  return (
    <ReactPaginate
      previousLabel={<FaArrowLeft />}
      nextLabel={<FaArrowRight />}
      breakLabel={'...'}
      breakClassName={'break-me'}
      pageCount={pageCount}
      marginPagesDisplayed={2}
      pageRangeDisplayed={2}
      onPageChange={(e) => handlePageClick(e)}
      containerClassName={'custom_pagination text-center'}
      activeClassName={'active'}
      disableInitialCallback={true}
      forcePage={pager.page - 1}
    />
  )
}

export default ListPager
