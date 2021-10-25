import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from 'src/Pages/Blog/mapToProps';
import BlogItem from 'src/components/Blog/BlogItem';
import Blogrightsidebar from 'src/Pages/Blog/BlogForm/BlogRightSidebar';
import ServiceData from 'src/components/Service/ServiceData';
import ReactPaginate from 'react-paginate';

const ArticleList = ({
  onFetchBlogs,
  blogs,
  totalBlogs,
  onFetchCategories,
  onFetchTags,
  categories,
  tags,
  searchValue,
  setSearchValue,
  loading,
}) => {
  const [pagination, setPagination] = React.useState({
    page: 0,
    pageSize: 4
  });
  const pageCount = totalBlogs / pagination.pageSize;
  const myRef = useRef(null);

  const handlePageClick = data => {
    let page = data.selected;
    setPagination({
      ...pagination,
      page
    });
    myRef.current.scrollIntoView();
  };

  useEffect(() => {
    onFetchBlogs({...searchValue, ...pagination});
  }, [onFetchBlogs, pagination, searchValue]);

  return (
    <section className="blog_area_two sec_pad" ref={myRef}>
      <div className="container">
        <div className="row">
          <h5 className="blog_subtitle text-center">
            Parce que <b>« La loi ne protège pas ceux qui l'ignorent »</b> et
            que <b>« nul n’est censé ignorer la loi »</b>
          </h5>
          <div className="m-5">
            <p className="f_400 f_size_18 mb-0 text-left">
              Qanoune met à disposition régulièrement des guides juridiques,
              permettant d’informer sur les procédures juridiques applicables
              dans les différentes juridictions françaises, algériennes,
              marocaines, et tunisiennes. et ce, de manière simple et
              interactive.
            </p>
            <br />
            <span className="f_300  text-left text-orange">*</span> Les lecteurs
            peuvent échanger leurs expériences, ou poser leurs questions
            directement aux Experts rédacteurs du guide si besoin d’avantages
            d’éclairage !
          </div>
          <div className="col-lg-8 blog_grid_info">
            <div className="row">
              {blogs
                ? blogs.map((blog, index) => (
                    <BlogItem
                      id={blog.slug}
                      key={index}
                      slug={blog.slug}
                      image={blog.imageUrl}
                      title={blog.title}
                      description={blog.subtitle}
                      publishedAt={blog.publishedAt}
                      adminName="Admin"
                      comments={`${blog.comments.length} Comments`}
                      country={blog.country}
                      className="col-sm-12 col-md-12 col-lg-6"
                    />
                  ))
                : ''}

              {/* <ArticleItem
                id="2"
                image="blog_list3.jpg"
                title="SuperEasy Ways To Learn Everything About LAWYER"
                description="Lorem ipsum dolor sit amet consectetur adipiscing elit ut aliquam, purus sit amet luctus venenatis, lectus magna fringilla urna, porttitor rhoncus dolor purus"
                publishedAt="March 20, 2021"
                adminName="Christian Bale"
                comments="3 Comments"
                className="col-sm-12 col-md-12 col-lg-6"
              /> */}
            </div>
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
              disableInitialCallback={true}
            />
          </div>
          <div className="col-lg-4">
            <Blogrightsidebar
              ServiceData={ServiceData}
              onFetchBlogs={onFetchBlogs}
              onFetchCategories={onFetchCategories}
              onFetchTags={onFetchTags}
              categories={categories}
              pagination={pagination}
              handlePageClick={e => handlePageClick(e)}
              tags={tags}
              blogs={blogs}
              searchValue={searchValue}
              setSearchValue={setSearchValue}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ArticleList;