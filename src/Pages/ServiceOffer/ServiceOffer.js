import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from './mapToProps';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import Breadcrumb from 'src/components/Section/Breadcrumb';
import ServiceOfferForm from './ServiceOfferForm/ServiceOfferForm';
import Footer from 'src/components/Footer/Footer';
import FooterData from 'src/components/Footer/FooterData';
import CustomModal from 'src/components/UI/CustomModal';
import { useHistory, useLocation } from 'react-router-dom';
import queryString from 'query-string';

const ServiceOffer = ({
  onFetchClientPlans,
  createClientStatus,
  clientPlans,
  client,
  onCreateClient
}) => {
  document.title = 'Paiement';

  const [open, setOpen] = React.useState(false);
  let history = useHistory();

  let location = useLocation();
  var parsed = queryString.parse(location.search);
  const { plan } = parsed;

  const onOpenModal = () => {
    setOpen(true);
  };
  const onCloseModal = () => {
    setOpen(false);
    history.push({
      pathname: '/'
    });
    window.location.reload();
  };

  useEffect(() => {
    onFetchClientPlans({
      // type: 'client',
      orderBy: 'price'
    });
  }, [onFetchClientPlans]);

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
        title='Les <b>services</b> et <b>tarifs</b> Qanoune'
        description={`
          Chez Qanoune, tous nos clients sont considérés et profitent de services de qualité, habituellement trop coûteux.<br/> 
          <b>Des prestations en moyenne 40% moins élevées qu’ailleurs. </br>
        `}
      />
      <ServiceOfferForm
        clientPlans={clientPlans}
        onCreateClient={onCreateClient}
        client={client}
        createClientStatus={createClientStatus}
        onOpenModal={onOpenModal}
        defaultPlan={plan}
      />
      <CustomModal
        status='success'
        title='Demande envoyé'
        subtitle={``}
        content={`Votre demande d'aide juridique est envoyée avec succés.\n\n\n `}
        open={open}
        onClose={onCloseModal}
      />
      <Footer FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(ServiceOffer);
