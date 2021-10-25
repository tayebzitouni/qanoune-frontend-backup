import React from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from './mapToProps';
import { useParams, useHistory } from 'react-router';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';
import ResetForm from './ResetPassword/ResetForm';
import CustomModal from 'src/components/UI/CustomModal';

const ResetPassword = ({
  onResetPassword,
  resetPasswordStatus,
  loading,
  user
}) => {
  const { resetToken } = useParams();
  const [open, setOpen] = React.useState(false);
  let history = useHistory();

  const onOpenModal = () => {
    setOpen(true);
  };
  const onCloseModal = () => {
    setOpen(false);
    history.push({
      pathname: '/Login'
    });
  };

  return (
    <div className="body_wrapper blue_background">
      <CustomNavbar
        slogo="sticky_logo"
        mClass="menu_four"
        nClass="w_menu ml-auto mr-auto"
      />
      <ResetForm
        onResetPassword={onResetPassword}
        resetPasswordStatus={resetPasswordStatus}
        onOpenModal={onOpenModal}
        loading={loading}
        resetToken={resetToken}
        user={user}
      />
      <CustomModal
        status="success"
        title="Mot de passe mis à jour"
        subtitle={``}
        content={` Votre mot de passe a bien été enregistrée. 
        Veuillez vous authentifiez avec vos identifiant.`}
        open={open}
        onClose={onCloseModal}
      />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(ResetPassword);
