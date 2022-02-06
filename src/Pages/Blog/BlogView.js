import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from 'src/Pages/Blog/mapToProps';
import { useParams } from 'react-router-dom';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import Breadcrumb from 'src/components/Section/Breadcrumb';
import Footer from 'src/components/Footer/Footer';
import FooterData from 'src/components/Footer/FooterData';
import BlogSingle from './BlogSingle/BlogSingle';
import { Helmet } from 'react-helmet-async';

const setTitle = (title) => {
  const el = document.querySelector('title');
  el.innerText = `${el.text} | ${title}`;
};

const setDescription = (desc) => {
  const el = document.querySelector("meta[name='description']");
  el.setAttribute('content', desc);
};

const BlogView = ({ onGetBlog, blog, loeading, ...props }) => {
  const { id } = useParams();

  document.title = blog ? blog.title : 'Guide Juridiques';

  setTitle(blog && blog.title ? blog.title : 'Guides juridiques');
  setDescription(blog && blog.subtitle ? blog.subtitle : 'Guides juridiques');

  useEffect(() => {
    onGetBlog(id);
  }, [onGetBlog]);

  return (
    <div className='body_wrapper bg_white'>
      <Helmet>
        <title>{blog && blog.title ? blog.title : 'Guides juridiques'}</title>
        <meta property='og:type' content='article' />
        <meta
          name='description'
          property='og:description'
          content={blog && blog.subtitle ? blog.subtitle : 'Guides juridiques'}
        />
        <meta
          name='image'
          property='og:image'
          content={
            blog && blog.imageUrl && blog.imageUrl !== ''
              ? blog.imageUrl
              : 'https://aimetamarque.com/wp-content/uploads/2021/06/placeholder-9-768x512.png'
          }
        />

        <meta
          name='author'
          property='article:author'
          content={blog?.user?.account?.lastName || 'Service de rédaction'}
        />
        <meta
          name='published_time'
          property='article:published_time'
          content={blog?.updatedAt || blog?.createdAt || new Date()}
        />
        <meta
          name='keywords'
          content={
            blog && blog.tags
              ? blog.tags
              : 'qanoune, guide juridiques, guide, juridique'
          }
        />

        <meta
          property='og:url'
          content='https://qanoune.com'
          data-react-helmet='true'
        />
        <meta property='og:type' content='website' data-react-helmet='true' />
      </Helmet>

      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        imgName='breadcrumb/banner_bg.png'
        title={'Guide juridique'}
        description={blog ? blog.title : ''}
      />
      <BlogSingle blog={blog} />
      {/* <BlogSingle blog={blog} /> */}
      <Footer FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(BlogView);
