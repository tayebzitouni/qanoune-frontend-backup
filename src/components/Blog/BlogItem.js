import React, { Component } from 'react';
import { Link } from 'react-router-dom';

const BlogItem = props => {
  let {
    id,
    slug,
    image,
    title,
    description,
    publishedAt,
    authorName,
    authorAvatar,
    comments,
    country,
    className
  } = props;
  
  // const countryName = country  ? country.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : ''

  const options = {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };

  const articleDate = new Date(publishedAt).toLocaleDateString(
    'fr-FR',
    options
  );

  return (
    <div className={className} key={id}>
      <div className="h_blog_item">
        {country && country != 'ALL' ? (
          <div className="blog_flag">
            <img src={require(`src/img/flags/${country}.png`)} alt={country} />
          </div>
        ) : (
          ''
        )}

        <Link to={`/guides-juridiques/${id}`}>
          {image ? (
            <img src={image} alt={title} />
          ) : (
            <img src="https://dummyimage.com/640x500/eee/aaa" alt={title} />
          )}
        </Link>
        <div className="h_blog_admin">
          {/* <img src={require('src/img/portrait-placeholder.jpg')} alt="blog" /> */}
          <div className="content">
            <Link to={`/guides-juridiques/${id}`} className="admin_name">
              {/* {authorName || 'By Qanoune'} */}
            </Link>
            <Link to={`/guides-juridiques/${id}`} className="post_time2">
              <i className="icon_clock_alt"></i>
              {articleDate}
            </Link>
          </div>
        </div>
        <div className="h_blog_content">
          <Link to={`/guides-juridiques/${id}`}>
            <h3>{title}</h3>
          </Link>
          <p>{description}</p>
          <div className="devider"></div>
          <div className="post-info-bottom">
            <Link to={`/guides-juridiques/${id}`} className="post-info-comments">
              <i className="icon_comment_alt" aria-hidden="true"></i>
              <span>{comments}</span>
            </Link>
            <Link to={`/guides-juridiques/${id}`} className="learn_btn_two">
              Voir Détail <i className="arrow_right"></i>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
export default BlogItem;
