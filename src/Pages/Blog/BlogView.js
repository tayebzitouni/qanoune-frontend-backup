import React, { useEffect } from 'react'
import { connect } from 'react-redux'
import { Helmet } from 'react-helmet-async'

import { mapStateToProps, mapDispatchToProps } from 'src/stores/blog/mapToProps'
import { useParams, useLocation } from 'react-router-dom'
import CustomNavbar from 'src/components/UI/CustomNavbar'
import Breadcrumb from 'src/components/Section/Breadcrumb'
import Footer from 'src/components/Footer/Footer'
import BlogSingle from '../../components/Blog/BlogSingle'

const BlogView = ({ onGetBlog, blog }) => {
  const { id } = useParams()
  const location = useLocation()
  console.log(location.pathname)

  useEffect(() => {
    onGetBlog(id)
  }, [onGetBlog, id])

  const headers = (blog) => (
    <Helmet>
      <title>{blog.title || 'Guides juridiques'}</title>
      <meta property='og:type' content='article' />
      <meta
        name='description'
        property='og:description'
        content={blog.subtitle || 'Guides juridiques'}
      />
      <meta
        name='image'
        property='og:image'
        content={
          blog.imageUrl || 'https://www.qanoune.com/img/logo_preview_h3eywm.png'
        }
      />

      <meta
        name='author'
        property='article:author'
        content={blog.user?.account?.lastName || 'Service de rédaction'}
      />
      <meta
        name='published_time'
        property='article:published_time'
        content={blog.updatedAt || blog.createdAt}
      />
      <meta name='keywords' content={blog.tags} />

      <meta
        property='og:url'
        content={`https://www.qanoune.com${location.pathname}`}
      />
    </Helmet>
  )

  return (
    <div className='body_wrapper bg_white'>
      {blog ? headers(blog) : null}
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        imgName='breadcrumb/banner_bg.png'
        title={'Guides juridique'}
        description={blog ? blog.title : ''}
      />
      {blog ? <BlogSingle blog={blog} /> : null}

      <Footer />
    </div>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(BlogView)
