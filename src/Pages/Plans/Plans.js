import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import {
  mapStateToProps,
  mapDispatchToProps
} from '../ServiceOffer/mapToProps';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import Breadcrumb from 'src/components/Section/Breadcrumb';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';
import PriceList from 'src/components/Pricing/PriceList';
import Features from 'src/components/Features/Features';

const Plans = ({ onFetchClientPlans, clientPlans }) => {
  useEffect(() => {
    onFetchClientPlans({
      type: 'client',
      orderBy: 'price'
    });
  }, [onFetchClientPlans]);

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
        Ptitle="Abonnement"
        Pdescription=""
      />
      <section className="sec_pad">
        <div className="price_content price_content_two mt-20">
          <PriceList clientPlans={clientPlans} />
        </div>
      </section>
      <Features />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(Plans);
