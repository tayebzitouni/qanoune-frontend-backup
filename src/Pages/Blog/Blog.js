import { connect } from 'react-redux'
import {
  mapStateToProps,
  mapDispatchToProps,
} from '../../stores/blog/mapToProps'
import CustomNavbar from 'src/components/UI/CustomNavbar'
import Breadcrumb from 'src/components/Section/Breadcrumb'
import Footer from 'src/components/Footer/Footer'
import { Helmet } from 'react-helmet-async'
import ArticleListWidget from 'src/widgets/ArticleListWidget'
import BlogSideBarWidget from 'src/widgets/BlogSideBarWidget'

const Blog = () => {
  return (
    <div className='body_wrapper bg_white'>
      <Helmet>
        <title>Guides Juridique</title>
        <meta property='article:section' content='Guide Juridique' />
      </Helmet>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        imgName='breadcrumb/banner_bg.png'
        title='Guides <b>juridiques</b>'
        description={` `}
      />
      <section className='blog_area_two sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-12'>
              <h5 className='blog_subtitle text-center'>
                Parce que <b>« La loi ne protège pas ceux qui l'ignorent »</b>{' '}
                et que <b>« nul n’est censé ignorer la loi »</b>
              </h5>
              <div className='mtb-50'>
                <p className='f_400 f_size_18 mb-0 text-left'>
                  Qanoune met à disposition régulièrement des guides juridiques,
                  permettant d’informer sur les procédures juridiques
                  applicables dans les différentes juridictions françaises,
                  algériennes, marocaines, et tunisiennes. Et ce, de manière
                  simple et interactive.
                </p>
                <br />
                <span className='f_300  text-left text-orange'>*</span> Les
                lecteurs peuvent échanger leurs expériences, ou poser leurs
                questions directement aux Experts rédacteurs du guide si besoin
                d’avantages d’éclairage !
              </div>
            </div>
            <div className='col-lg-8'>
              <ArticleListWidget />
            </div>
            <div className='col-lg-4'>
              <BlogSideBarWidget />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(Blog)
