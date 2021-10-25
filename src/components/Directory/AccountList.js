import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import {
  mapStateToProps,
  mapDispatchToProps
} from 'src/Pages/Directory/mapToProps';
import AccountItem from './AccountItem';
import ReactPaginate from 'react-paginate';

const AccountList = ({
  handlePageClick,
  accounts,
  totalAccounts,
  topRef,
  pageCount,
  loading
}) => {
 
  return (
    <section className="directory_result" ref={topRef}>
      <div className="container">
        <h2 className="f_size_30 f_600 t_color3 l_height45 text-center mb_90 mt_90">
          {/* Liste des Professionnels <br /> partenaire Qanoune.com */}
        </h2>
        <div className="row p_service_info">
          {accounts.length ? (
            accounts.map(account => {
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
              );
            })
          ) : loading !== true ? (
            <h5> Chargement... </h5>
          ) : (
            <h2> Aucun résultat trouvé </h2>
          )}
          <ReactPaginate
            previousLabel={<i className="ti-arrow-left"></i>}
            nextLabel={<i className="ti-arrow-right"></i>}
            breakLabel={'...'}
            breakClassName={'break-me'}
            pageCount={pageCount}
            marginPagesDisplayed={2}
            pageRangeDisplayed={4}
            onPageChange={e => handlePageClick(e)}
            containerClassName={'custom_pagination text-center'}
            activeClassName={'active'}
          />
        </div>
      </div>
    </section>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(AccountList);
