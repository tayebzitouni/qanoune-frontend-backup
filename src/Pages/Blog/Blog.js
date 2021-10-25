import React, { useState, useEffect } from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from './mapToProps';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import Breadcrumb from 'src/components/Section/Breadcrumb';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';
import ArticleList from 'src/Pages/Blog/BlogForm/ArticleList';

const Blog = ({
  onFetchBlogs,
  onFetchCategories,
  onFetchTags,
  blogs,
  categories,
  tags,
  totalBlogs,
  loading
}) => {

  const [searchValue, setSearchValue] = useState({
    country: '',
    search: '',
    category: ''
  });

  document.title = 'Guides Juridiques'


  return (
    <div className="body_wrapper bg_white">
      <CustomNavbar
        slogo="sticky_logo"
        mClass="menu_four"
        nClass="w_menu ml-auto mr-auto"
      />
      <Breadcrumb
        breadcrumbClass="breadcrumb_area"
        imgName="breadcrumb/banner_bg.png"
        Ptitle="Guides <b>juridiques</b>"
        Pdescription={` `}
      />
      {/* <BlogGrid /> */}
      <ArticleList
        onFetchBlogs={onFetchBlogs}
        onFetchCategories={onFetchCategories}
        onFetchTags={onFetchTags}
        blogs={blogs}
        categories={categories}
        tags={tags}
        totalBlogs={totalBlogs}
        searchValue={searchValue}
        setSearchValue={setSearchValue}
      />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(Blog);
