import React from 'react';
import CustomNavbar from '../../components/UI/CustomNavbar';
import Breadcrumb from '../../components/Section/Breadcrumb';
import ConditionsSection from './ConditionsSection';
import FooterTwo from '../../components/Footer/FooterTwo';
import FooterData from '../../components/Footer/FooterData';

const Conditions = () => {
  return (
    <div className="body_wrapper">
      <CustomNavbar
        slogo="sticky_logo"
        mClass="menu_four"
        nClass="w_menu ml-auto mr-auto"
      />
      <Breadcrumb
        breadcrumbClass="breadcrumb_area"
        imgName="breadcrumb/banner_bg.png"
        Ptitle="Conditions Générale d'utilisation"
        // Pdescription="Charte Professionnelle"
      />
      <ConditionsSection />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};
export default Conditions;
