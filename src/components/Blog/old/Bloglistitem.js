import React from 'react';

const Bloglistitem = props => {
  let { ServiceData } = props;
  return (
    <>
      {ServiceData.Blist.map(post => {
        return (
          <div className="blog_list_item mb_50" key={post.id}>
            <img
              className="img-fluid"
              src={require('src/img/' + post.image)}
              alt=""
            />
            <div className="blog_content">
              <div className="post_date">
                <h2>
                  {post.pdate} <span>{post.Month}</span>
                </h2>
              </div>
              <div className="entry_post_info">
                <a href=".#"> By: Admin</a>
                <a href=".#">2 Comments</a>
                <a href=".#">Qanoune</a>
              </div>
              <a href="/BlogSingle">
                <h5 className="f_p f_size_20 f_500 t_color mb_20">
                  {post.title}
                </h5>
              </a>
              <p className="f_400 mb_20">{post.description}</p>
              <a href="/BlogSingle" className="learn_btn_two">
                Voir Détail <i className="ti-arrow-right"></i>
              </a>
            </div>
          </div>
        );
      })}
    </>
  );
};
export default Bloglistitem;
