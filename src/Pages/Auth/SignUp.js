import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from './mapToProps';
import { useHistory, useLocation } from 'react-router-dom';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';
import SignupForm from './SignupForm/SignupForm';
import PriceData from 'src/components/Pricing/PriceData';
import SectionMedia from 'src/components/Section/SectionMedia';
import ProPriceSection from 'src/components/Pricing/ProPriceSection';
import CustomModal from 'src/components/UI/CustomModal';
import Breadcrumb from 'src/components/Section/Breadcrumb';
import Reveal from 'react-reveal/Reveal/';
import queryString from 'query-string';

const Signup = ({
  onRegister,
  onFetchProPlans,
  proPlans,
  registerStatus,
  loading
}) => {
  const [open, setOpen] = React.useState(false);
  let history = useHistory();

  let location = useLocation();
  var parsed = queryString.parse(location.search);
  const { plan } = parsed;
  console.log("🚀 ~ plan", plan)

  const onOpenModal = () => {
    setOpen(true);
  };
  const onCloseModal = () => {
    setOpen(false);
    history.push({
      pathname: '/'
    });
  };

  const scrollDown = useRef(null);

  const handleScrollDown = () => {
    scrollDown.current.scrollIntoView();
  };

  return (
    // <div className="body_wrapper blue_background">
    <div className="body_wrapper">
      {/* <CustomNavbar hbtnClass="new_btn" /> */}
      <CustomNavbar
        slogo="sticky_logo"
        mClass="menu_four"
        nClass="w_menu ml-auto mr-auto"
      />
      <section className={`breadcrumb_area signup_area big_area`}>
        <div className="container">
          <div className="breadcrumb_content text-left">
            <Reveal effect="fadeInUp">
              <h1 className="f_p f_400 f_size_50 w_color l_height50 mb_20"></h1>
            </Reveal>
          </div>
        </div>
      </section>

      <SignupForm
        onRegister={onRegister}
        onFetchProPlans={onFetchProPlans}
        proPlans={proPlans}
        onOpenModal={onOpenModal}
        registerStatus={registerStatus}
        handleScrollDown={handleScrollDown}
        defaultPlan={plan}
      />
      <SectionMedia scrollDown={scrollDown} />
      <ProPriceSection
        title="Les plans référencement et accompagnement professionnel"
        PriceData={PriceData}
        tClass={'no_word_break'}
      />
      <CustomModal
        status="success"
        title="Inscription enregistrée"
        subtitle={``}
        content={` Votre inscription a bien été enregistrée. 
        Veuillez patienter jusqu'à la validation de vos informations par l'administrateur. 
        Un e-mail de confirmation vous sera envoyé une fois votre compte validé. `}
        open={open}
        onClose={onCloseModal}
      />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(Signup);
