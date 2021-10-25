import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from 'src/Pages/Blog/mapToProps';
import { Formik } from 'formik';
import countries from 'src/utils/countries';
import { Link } from 'react-router-dom';

const BlogRightSidebar = ({
  ServiceData,
  onFetchBlogs,
  onFetchCategories,
  onFetchTags,
  categories,
  tags,
  pagination,
  handlePageClick,
  blogs,
  searchValue,
  setSearchValue
}) => {
  const countryOptions = countries.getAllCountries();

  const searchInitialValue = searchValue;

  useEffect(() => {
    onFetchCategories();
    onFetchTags();
  }, [onFetchCategories, onFetchTags]);

  // const topRef = useRef(null);
  const handleSearchBlog = data => {
    setSearchValue({ ...data });
    // let page = data.selected;
    handlePageClick({
      selected: 0
    });
    onFetchBlogs({ ...data, ...pagination, page: 0 });

    // setFilter({
    //   ...filter,
    //   page
    // });
    // topRef.current.scrollIntoView();
  };

  return (
    <div className="blog-sidebar">
      <div className="widget sidebar_widget widget_search">
        <Formik
          initialValues={searchInitialValue}
          // validationSchema={validationSchema}
          onSubmit={values => {
            handleSearchBlog(values);
          }}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue
          }) => (
            <form onSubmit={handleSubmit} className="blog_search_form">
              <div className="widget_title">
                <h3 className="f_p f_size_20 t_color3">Recherche</h3>
                <div className="border_bottom"></div>
              </div>
              <div className="form-group search-form input-group">
                <input
                  type="text"
                  className="form-control widget_input"
                  placeholder="Mot clé"
                  name="search"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.search}
                />
                <button type="submit">
                  <i className="ti-search"></i>
                </button>
              </div>
              <div className="form-group search-form">
                <select
                  type="text"
                  className="form-control select-css"
                  id="country"
                  defaultValue=""
                  name="country"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.country}
                >
                  <option value="" disabled>
                    Pays
                  </option>
                  <option value="all">Tout</option>
                  <option disabled />
                  {countryOptions.map(country => (
                    <option key={country.shortCode} value={country.shortCode}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group search-form">
                <select
                  className="form-control select-css"
                  name="category"
                  defaultValue=""
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.category || searchValue.category}
                >
                  <option value="" disabled>
                    Categorie
                  </option>
                  <option value="all">Toutes</option>
                  {categories && categories.length
                    ? categories.map(category => (
                        <option value={category.name} key={category.id}>
                          {category.displayName}
                        </option>
                      ))
                    : ''}
                </select>
              </div>
              <div className="form-group ">
                <button
                  type="submit"
                  className="btn_hover btn_four btn_max_width"
                >
                  <i className="fa fa-search"></i>
                  Recherche
                </button>
              </div>
            </form>
          )}
        </Formik>
      </div>
      <div className="widget sidebar_widget widget_recent_post mt_60">
        <div className="widget_title">
          <h3 className="f_p f_size_20 t_color3">Article récent</h3>
          <div className="border_bottom"></div>
        </div>
        {blogs && blogs.length
          ? blogs.slice(0, 3).map(post => {
              const options = {
                weekday: 'short',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              };

              let articleDate = new Date(post.publishedAt).toLocaleDateString(
                'fr-FR',
                options
              );

              return (
                <div className="media post_item" key={post.id}>
                  {post.imageUrl ? (
                    <img src={post.imageUrl} alt={post.title} height="70" />
                  ) : (
                    <img
                      src="https://dummyimage.com/640x500/eee/aaa"
                      alt={post.title}
                      height="70"
                    />
                  )}
                  <div className="media-body">
                    <Link to={`/guides-juridiques/${post.id}`}>
                      <h3 className="f_size_16 f_p f_400">{post.title}</h3>
                    </Link>
                    <div className="entry_post_info">
                      <span>By Admin | {articleDate}</span>
                    </div>
                  </div>
                </div>
              );
            })
          : ''}
      </div>
      <div className="widget sidebar_widget widget_categorie mt_60">
        <div className="widget_title">
          <h3 className="f_p f_size_20 t_color3">Catégories</h3>
          <div className="border_bottom"></div>
        </div>
        <ul className="list-unstyled">
          {categories && categories.length
            ? categories.map((category, index) => (
                <li key={index}>
                  <a
                    className="pointer"
                    data-category={category.name}
                    onClick={event => {
                      setSearchValue({
                        ...pagination,
                        ...searchValue,
                        page: 0,
                        category: event.currentTarget.dataset.category
                      });
                    }}
                  >
                    <span>{category.displayName}</span>
                    <em>({category.articlesCount})</em>
                  </a>
                </li>
              ))
            : ''}
        </ul>
      </div>
      <div className="widget sidebar_widget widget_tag_cloud mt_60">
        <div className="widget_title">
          <h3 className="f_p f_size_20 t_color3">Tags</h3>
          <div className="border_bottom"></div>
        </div>
        <div className="post-tags">
          {tags && tags.length
            ? tags.map((tag, index) => (
                <Link to="/guides-juridiques" key={index}>
                  {tag.displayName}
                </Link>
              ))
            : ' '}
        </div>
      </div>
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(BlogRightSidebar);
