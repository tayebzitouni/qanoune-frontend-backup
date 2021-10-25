import React from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from 'src/Pages/Home/mapToProps';
import { useHistory } from 'react-router-dom';
import CookieConsent from 'react-cookie-consent';

import CustomNavbar from 'src/components/UI/CustomNavbar';
import QanouneBanner from 'src/Pages/Home/SearchForm/QanouneBanner';
import AdvantagesSection from 'src/components/Service/AdvantagesSection';
import HomeBlogSection from 'src/components/Blog/HomeBlogSection';
import SectionAction from 'src/components/Section/SectionAction';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';
import CustomModal from 'src/components/UI/CustomModal';
import SectionPresentation from 'src/components/Section/SectionPresentation';
import AdjectifSection from 'src/components/Service/AdjectifSection';
import ErpTestimonial from 'src/components/Testimonial/ErpTestimonial';

const Home = () => {
  const [open, setOpen] = React.useState(false);
  let history = useHistory();

  const onOpenModal = () => {
    setOpen(true);
  };
  
  const onCloseModal = () => {
    setOpen(false);
    history.push({
      pathname: '/'
    });
  };

  return (
    <div className="body_wrapper">
      <CustomNavbar
        mClass="menu_four hosting_menu"
        nClass="w_menu"
        slogo="sticky_logo"
      />
      <QanouneBanner />
      <AdvantagesSection />
      <SectionPresentation />
      <AdjectifSection />
      <ErpTestimonial />
      <SectionAction />
      {/* <Partner /> */}
      <HomeBlogSection />
      <CustomModal
        status="success"
        title="Demande de service envoyée"
        subtitle={``}
        content={`Votre demande de service a bien été envoyée.`}
        open={open}
        onClose={onCloseModal}
      />
      <CookieConsent
        location="bottom"
        buttonText="J'accepte"
        cookieName="myAwesomeCookieName2"
        className="cookies_banner"
        style={{ background: '#fff', color: '#333' }}
        // buttonStyle={{ color: '#4e503b', fontSize: '13px' }}
        expires={150}
      >
        Ce site utilise des cookies pour améliorer l’ expérience utilisateur.{' '}
      </CookieConsent>
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(Home);
