import React from 'react';
import { connect } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';
import { mapStateToProps, mapDispatchToProps } from './mapToProps';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import ForgotForm from 'src/Pages/Auth/ForgotForm/ForgotForm';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';
import CustomModal from 'src/components/UI/CustomModal';

const Forgot = ({
  onForgotPassword,
  forgotPasswordStatus,
  loading,
}) => {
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
    <div className="body_wrapper blue_background">
      <CustomNavbar
        slogo="sticky_logo"
        mClass="menu_four"
        nClass="w_menu ml-auto mr-auto"
      />
      <ForgotForm
        onForgotPassword={onForgotPassword}
        forgotPasswordStatus={forgotPasswordStatus}
        onOpenModal={onOpenModal}
        loading={loading}
      />
      <CustomModal
        status="success"
        title="Réinitialisation de mot de passe"
        subtitle={``}
        content={`Un e-mail a été envoyé à votre adresse mail. suivez les instructions fournies pour réinitialiser votre mot de passe`}
        open={open}
        onClose={onCloseModal}
      />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(Forgot);
