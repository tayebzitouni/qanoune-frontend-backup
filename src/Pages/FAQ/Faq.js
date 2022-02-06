import React from 'react';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import Breadcrumb from 'src/components/Section/Breadcrumb';
import FaqSection from 'src/components/Section/FaqSection';
import Footer from 'src/components/Footer/Footer';
import FooterData from 'src/components/Footer/FooterData';
import { Helmet } from 'react-helmet';

const Faq = () => {
  document.title = 'FAQ';

  return (
    <div className='body_wrapper'>
      <Helmet>
        <title>FAQ</title>
        <meta
          name='description'
          content='vous trouverez ci-dessous les réponses aux questions les plus fréquentes'
        />
      </Helmet>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area big_area'
        imgName='breadcrumb/banner_bg.png'
        title='Vous vous posez des <b>Questions</b> ?'
        description=''
      />
      <FaqSection />
      <Footer FooterData={FooterData} />
    </div>
  );
};
export default Faq;
