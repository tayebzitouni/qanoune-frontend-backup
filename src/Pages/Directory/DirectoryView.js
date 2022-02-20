import React from 'react';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import AccountView from 'src/components/Directory/AccountSingle';
import Footer from 'src/components/Footer/Footer';
import FooterData from 'src/components/Footer/FooterData';
import Breadcrumb from 'src/components/Section/Breadcrumb';

const DirectoryView = () => {
  return (
    <div className='body_wrapper'>
      <CustomNavbar
        mClass='menu_four hosting_menu'
        nClass='w_menu'
        slogo='sticky_logo'
      />
      <h1 style={{ display: 'none' }}>Annuaires Professionnel</h1>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Détails du profile'
      />
      <AccountView pClass='pt-10 mb-0' />
      <Footer FooterData={FooterData} />
    </div>
  );
};
export default DirectoryView;
