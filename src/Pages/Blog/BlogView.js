import React, { useEffect } from 'react'
import { connect } from 'react-redux'

import { mapStateToProps, mapDispatchToProps } from 'src/stores/blog/mapToProps'
import { useParams } from 'react-router-dom'
import CustomNavbar from 'src/components/UI/CustomNavbar'
import Breadcrumb from 'src/components/Section/Breadcrumb'
import Footer from 'src/components/Footer/Footer'
import BlogSingle from '../../components/Blog/BlogSingle'

const BlogView = ({ onGetBlog, blog }) => {
  const { id } = useParams()

  useEffect(() => {
    onGetBlog(id)
    // FOR PRERENDER.IO
    window.prerenderReady = true
  }, [onGetBlog, id])

  return (
    <div className='body_wrapper bg_white'>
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
