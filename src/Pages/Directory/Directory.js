import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import {
  mapStateToProps,
  mapDispatchToProps
} from 'src/Pages/Directory/mapToProps';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import SearchDirectory from 'src/Pages/Directory/SearchForm/SearchDirectory';
import AccountList from 'src/components/Directory/AccountList';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';
import DirectoryData from 'src/components/Directory/DirectoryData';
import { Helmet } from 'react-helmet';

const Directory = ({
  onFetchSkills,
  skills,
  onFetchAccounts,
  accounts,
  totalAccounts,
  loading,
  ...props
}) => {

  
  document.title = 'Annuaires Professionnel';
  


  const homeFilter = (props.location.state && props.location.state.homeFilter) || {};
  const [filter, setFilter] = React.useState({
    page: 0,
    pageSize: 5,
    profession: '',
    countryCode: '',
    regionCode: '',
    ...homeFilter
  });

  const [pagination, setPagination] = React.useState({
    page: 0,
    pageSize: 5
  });

  const pageCount = totalAccounts / pagination.pageSize;
  const topRef = useRef(null);

  const handlePageClick = data => {
    let page = data.selected;
    setPagination({
      ...pagination,
      page
    });
    setFilter({
      ...filter,
      page
    });
    topRef.current.scrollIntoView();
  };

  const handleSearchFilter = data => {
    
    setFilter({
      ...filter,
      ...data
    });
    // setPagination({
    //   ...pagination,
    //   page
    // });
    // setFilter({
    //   ...filter,
    //   page
    // });
    // topRef.current.scrollIntoView();
  };

  useEffect(() => {
    onFetchAccounts(filter);
  }, [onFetchAccounts, filter]);

  useEffect(() => {
    onFetchSkills();
  }, [onFetchSkills]);

  return (
    <div className="body_wrapper">
      <Helmet>
        <title>Annuaires Professionnel</title>
        <meta name="description" content={'Annuaires Professionnel'} />
      </Helmet>
      <CustomNavbar
        mClass="menu_four white_navbar"
        cClass="custom_container p0"
        nClass="mr-auto ml-auto"
        hbtnClass="menu_cus"

        // slogo="sticky_logo"
        // nClass="w_menu ml-auto mr-auto"
      />
      <SearchDirectory
        skills={skills}
        handleSearchFilter={handleSearchFilter}
        filter={filter}
      />
      <AccountList
        DirectoryData={DirectoryData}
        pClasst="pt-10 mb-0"
        handlePageClick={handlePageClick}
        accounts={accounts}
        totalAccounts={totalAccounts}
        topRef={topRef}
        pageCount={pageCount}
      />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(Directory);
