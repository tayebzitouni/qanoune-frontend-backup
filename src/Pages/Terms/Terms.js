import React from 'react';
import CustomNavbar from '../../components/UI/CustomNavbar';
import Breadcrumb from '../../components/Section/Breadcrumb';
import TermsSection from './TermsSection';
import Footer from '../../components/Footer/Footer';
import FooterData from '../../components/Footer/FooterData';

const Terms = () => {
  return (
    <div className='body_wrapper'>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        imgName='breadcrumb/banner_bg.png'
        title='Charte des Professionnels Partners'
        // title="Charte Professionnelle"
      />
      <TermsSection />
      <Footer FooterData={FooterData} />
    </div>
  );
};
export default Terms;
