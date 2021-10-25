import React from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from './mapToProps';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import LoginProForm from 'src/Pages/Auth/LoginForm/LoginForm';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';

const Login = ({ onLogin, onOpenModal, loginStatus, loading, token, user }) => {
  return (
    <div className="body_wrapper blue_background">
      <CustomNavbar
        slogo="sticky_logo"
        mClass="menu_four"
        nClass="w_menu ml-auto mr-auto"
      />
      <LoginProForm
        onLogin={onLogin}
        loginStatus={loginStatus}
        onOpenModal={onOpenModal}
        loading={loading}
        token={token}
        user={user}
      />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(Login);
