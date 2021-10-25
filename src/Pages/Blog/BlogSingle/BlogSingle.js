import React, { useEffect, useState } from 'react';
import AdminView from 'src/components/Blog/AdminView';
import Comment from 'src/components/Blog/Comment';
import Preloader from 'src/components/UI/Preloader';
import CommentForm from '../CommentForm/CommentForm';

const BlogSingle = ({ blog }) => {
  const handleScrollToRef = el => {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  function makeContentTable() {
    let content = document.querySelector('#content');
    let headers =
      Array.prototype.slice.call(content.getElementsByTagName('h2')) || '';
    document.getElementById('table_contents').innerHTML = '';
    let list = document.getElementById('table_contents');
    let index = 0;
    headers.forEach(element => {
      index++;
      let node = document.createElement('a');
      let item = document.createElement('li');
      element.id = element.innerText;
      element.classList.add('anchor');
      //   node.href = '#' + element.innerText;

      element.setAttribute('ref', element.innerText);
      //   node.setAttribute('onClick',handleScrollToRef());
      node.onclick = function() {
        handleScrollToRef(element);
      };
      node.classList.add('cursor-pointer');
      //   node.setAttribute('onClick', inputEl.current.scrollIntoView());

      // let text = document.createTextNode(index + ' - ' + element.innerText);
      let text = document.createTextNode(element.innerText);
      node.appendChild(text);
      item.appendChild(node);
      list.appendChild(item);
    });
  }

  const [articleDate, setArticleDate] = useState({ month: '', day: '' });

  useEffect(() => {
    if (blog) {
      makeContentTable();
      const publishedAt = new Date(blog.publishedAt);
      const month = new Intl.DateTimeFormat('fr-FR', {
        month: 'long'
      }).format();
      const day = publishedAt.getDay();

      setArticleDate({
        month,
        day
      });
    }
  }, [blog]);

  return blog ? (
    <section className="blog_area sec_pad">
      <div className="container">
        <div className="row">
          <div className="col-lg-8 blog_sidebar_left">
            <div className="blog_single mb_50">
              {blog.imageUrl ? (
                <img
                  className="img-fluid"
                  src={blog.imageUrl}
                  alt={blog.title}
                />
              ) : (
                <img
                  className="img-fluid"
                  src="https://dummyimage.com/640x500/eee/aaa"
                  alt={blog.title}
                />
              )}
              <div className="blog_content">
                <div className="post_date">
                  <h2>
                    {articleDate.day} <span>{articleDate.month}</span>
                  </h2>
                </div>
                <div className="entry_post_info">
                  By: <a href="#">Admin</a>
                  <a href="#">{blog.comments.length} Comments</a>
                  <a href="#">Qanoune</a>
                </div>
                <h5 className="f_p f_size_20 f_500 t_color mb-30">
                  {blog.title}
                </h5>
                <p
                  className="f_400 mb-30"
                  id="content"
                  dangerouslySetInnerHTML={{ __html: blog.content }}
                />
                <div className="post_share">
                  <div className="post-nam"> Partage</div>
                  <div className="flex">
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`}
                    >
                      <i className="ti-facebook"></i>Facebook
                    </a>
                    <a
                      href={`http://twitter.com/share?text=${blog.slug}&url=${window.location.href}`}
                    >
                      <i className="ti-twitter"></i>Twitter
                    </a>
                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${window.location.href}`}
                    >
                      <i className="ti-linkedin"></i>LinkedIn
                    </a>
                  </div>
                </div>
                <div className="post_tag d-flex">
                  {blog.tags.length ? (
                    <div className="post-nam"> Tags: </div>
                  ) : (
                    ''
                  )}
                  {blog.tags.map((tag, key) => (
                    <a href="#" key={key}>
                      {tag.displayName}
                    </a>
                  ))}
                </div>
                <AdminView account={blog.user.account} />
              </div>
            </div>
            {blog.comments.length ? (
              <div className="widget_title mt_100">
                <h3 className="f_p f_size_20 t_color3">
                  {blog.comments.length} Commentaires
                </h3>
                <div className="border_bottom"></div>
              </div>
            ) : (
              ''
            )}

            <ul className="comment-box list-unstyled mb-0">
              {blog.comments.length
                ? blog.comments.map((comment, key) => (
                    <Comment comment={comment} key={key} />
                  ))
                : ''}
            </ul>
            <div className="widget_title mt_100">
              <h3 className="f_p f_size_20 t_color3">Laisser un commentaire</h3>
              <div className="border_bottom"></div>
            </div>
            <CommentForm blogId={blog.id} />
          </div>
          <div className="col-lg-4">
            <div className="blog-sidebar">
              <div className="widget sidebar_widget widget_categorie position-fixed">
                <div className="widget_title">
                  <h3 className="f_p f_size_20 t_color3">Table des matières</h3>
                  <div className="border_bottom"></div>
                </div>
                <ul id="table_contents"></ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  ) : (
    <Preloader />
  );
};

export default BlogSingle;
