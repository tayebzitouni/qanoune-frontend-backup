import { useRouter } from 'next/router'
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa'
import ReactPaginate from 'react-paginate'

import { Pager } from '@/api/models/filters'

type Props = {
  pageCount: number
}
const ListPager = (props: Props) => {
  const { pageCount } = props
  const router = useRouter()
  const { query } = router
  const pager: Pager = {}

  for (const key of ['page', 'size', 'orderBy', 'order']) {
    if (key in query) {
      if (['page', 'size'].includes(key)) {
        pager[key] = parseFloat(query[key] as string)
      } else {
        pager[key] = query[key]
      }
    }
  }
  if (!pager.page) {
    pager.page = 1
  }

  console.log({ initPager: pager, pageCount })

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
