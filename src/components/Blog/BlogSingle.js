import React, { useEffect, useState } from 'react'
import { FaFacebook, FaLinkedin, FaTwitter } from 'react-icons/fa'
import { Helmet } from 'react-helmet-async'
import AdminView from 'src/components/Blog/AdminView'
import Comment from 'src/components/Blog/Comment'
import CommentForm from '../../Pages/Blog/CommentForm/CommentForm'

const BlogSingle = ({ blog }) => {
  const handleScrollToRef = (el) => {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const [articleDate, setArticleDate] = useState({ month: '', day: '' })
  // TODO: Make it a component!!
  const makeContentTable = () => {
    let content = document.querySelector('#content')
    let headers =
      Array.prototype.slice.call(content.getElementsByTagName('h2')) || ''
    document.getElementById('table_contents').innerHTML = ''
    let list = document.getElementById('table_contents')
    let index = 0
    headers.forEach((element) => {
      index = index + 1
      let node = document.createElement('a')
      let item = document.createElement('li')
      element.id = element.innerText
      element.classList.add('anchor')

      element.setAttribute('ref', element.innerText)
      node.onclick = function () {
        handleScrollToRef(element)
      }
      node.classList.add('cursor-pointer')

      let text = document.createTextNode(element.innerText)
      node.appendChild(text)
      item.appendChild(node)
      list.appendChild(item)
    })
  }
  useEffect(() => {
    makeContentTable()
    const publishedAt = new Date(blog.publishedAt)
    const month = new Intl.DateTimeFormat('fr-FR', {
      month: 'long',
    }).format()
    const day = publishedAt.getDay()

    setArticleDate({
      month,
      day,
    })
    // FOR PRERENDER.IO
    window.prerenderReady = true
  }, [blog])

  return (
    <>
      <Helmet>
        <title>{blog.title || 'Guides juridiques'}</title>
        <meta property='og:title' content={blog.title} />
        <meta property='twitter:title' content={blog.title} />
        <meta property='og:type' content='article' />
        <meta property='article:section' content='Guide Juridique' />
        <meta property='twitter:url' content={window.location.href} />
        <meta property='og:url' content={window.location.href} />

        <meta
          property='og:description'
          content={blog.subtitle || 'Guides juridiques'}
        />
        <meta
          property='twitter:description'
          content={blog.subtitle || 'Guides juridiques'}
        />
        {blog.imageUrl ? (
          <>
            <meta property='og:image' content={blog.imageUrl} />
            <meta property='twitter:image' content={blog.imageUrl} />
          </>
        ) : null}

        <meta
          property='article:author'
          content={blog.user?.account?.lastName || 'Service de rédaction'}
        />
        <meta
          property='article:published_time'
          content={blog.updatedAt || blog.createdAt}
        />
        <meta name='keywords' content={blog.tags.map((x) => x.displayName)} />
      </Helmet>
      <section className='blog_area sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-8 blog_sidebar_left'>
              <div className='blog_single mb_50'>
                <img
                  className='img-fluid'
                  src={
                    blog.imageUrl || 'https://dummyimage.com/640x500/eee/aaa'
                  }
                  alt={blog.title}
                />
                <div className='blog_content'>
                  <div className='post_date'>
                    <h2>
                      {articleDate.day} <span>{articleDate.month}</span>
                    </h2>
                  </div>
                  <div className='entry_post_info'>
                    By: <a>Admin</a>
                    <a>{blog.comments.length} Comments</a>
                    <a>Qanoune</a>
                  </div>
                  <h5 className='f_p f_size_20 f_500 t_color mb-30'>
                    {blog.title}
                  </h5>
                  <p
                    className='f_400 mb-30'
                    id='content'
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                  />
                  <div className='post_share'>
                    <div className='post-nam'> Partage</div>
                    <div className='flex'>
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`}
                      >
                        <FaFacebook />
                        &nbsp;Facebook
                      </a>
                      <a
                        href={`http://twitter.com/share?text=${blog.slug}&url=${window.location.href}`}
                      >
                        <FaTwitter />
                        &nbsp; Twitter
                      </a>
                      <a
                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${window.location.href}`}
                      >
                        <FaLinkedin />
                        &nbsp;LinkedIn
                      </a>
                    </div>
                  </div>

                  <AdminView account={blog.user.account} />
                </div>
              </div>
              {blog.comments.length ? (
                <div className='widget_title mt_100'>
                  <h3 className='f_p f_size_20 t_color3'>
                    {blog.comments.length} Commentaires
                  </h3>
                  <div className='border_bottom'></div>
                </div>
              ) : (
                ''
              )}

              <ul className='comment-box list-unstyled mb-0'>
                {blog.comments.length
                  ? blog.comments.map((comment, key) => (
                      <Comment comment={comment} key={key} />
                    ))
                  : ''}
              </ul>
              <div className='widget_title mt_100'>
                <h3 className='f_p f_size_20 t_color3'>
                  Laisser un commentaire
                </h3>
                <div className='border_bottom'></div>
              </div>
              <CommentForm blogId={blog.id} />
            </div>
            <div className='col-lg-4'>
              <div className='blog-sidebar'>
                <div className='widget sidebar_widget widget_categorie'>
                  <div className='widget_title'>
                    <h3 className='f_p f_size_20 t_color3'>
                      Table des matières
                    </h3>
                    <div className='border_bottom'></div>
                  </div>
                  <ul id='table_contents'></ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default BlogSingle
