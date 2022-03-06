import React, { useEffect } from 'react'
import ReactPaginate from 'react-paginate'
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa'
import AccountItem from './AccountItem'

const AccountList = ({
  setFilters,
  fetchAccounts,
  totalAccounts,
  filters,
  accounts,
  topRef,
  loading,
}) => {
  useEffect(() => {
    fetchAccounts(filters)
    // FOR PRERENDER.IO
    window.prerenderReady = true
  }, [fetchAccounts, filters])
  const pageCount = Math.ceil(totalAccounts / filters.pageSize)

  const handlePageClick = ({ selected }) => {
    setFilters({ ...filters, page: selected })
    window.scrollTo(0, 0)
  }
  return (
    <section className='directory_result' ref={topRef}>
      <div className='container'>
        <div className='row p_service_info'>
          {accounts.length ? (
            accounts.map((account) => {
              return (
                <AccountItem
                  avatar={account.avatar || account.imageUrl}
                  fullName={account.firstName + ' ' + account.lastName}
                  profession={account.profession}
                  description={account.description}
                  address={account.addresses[0]}
                  skills={account.skills}
                  key={account.id}
                  account={account}
                />
              )
            })
          ) : loading ? (
            <h2 className='text-center'> Chargement... </h2>
          ) : (
            <h2 className='text-center'> Aucun résultat trouvé </h2>
          )}
          {accounts.length ? (
            <ReactPaginate
              previousLabel={<FaArrowLeft />}
              nextLabel={<FaArrowRight />}
              breakLabel={'...'}
              breakClassName={'break-me'}
              pageCount={pageCount}
              marginPagesDisplayed={2}
              pageRangeDisplayed={4}
              onPageChange={handlePageClick}
              containerClassName={'custom_pagination text-center'}
              activeClassName={'active'}
            />
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default AccountList
