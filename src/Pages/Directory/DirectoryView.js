import React from 'react';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import AccountView from 'src/components/Directory/AccountSingle';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';
// import DirectoryData from 'src/components/Directory/DirectoryData';
import Breadcrumb from 'src/components/Section/Breadcrumb';

const DirectoryView = () => {
  return (
    <div className="body_wrapper">
      <CustomNavbar
        mClass="menu_four hosting_menu"
        nClass="w_menu"
        slogo="sticky_logo"
      />
      <h1 style={{ display:'none' }}>Annuaires Professionnel</h1>
      <Breadcrumb
        breadcrumbClass="breadcrumb_area"
        Ptitle="Détails du profile"
        // Pdescription="Lorem ipsum dolor"
      />
      <AccountView pClasst="pt-10 mb-0" />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};
export default DirectoryView;
