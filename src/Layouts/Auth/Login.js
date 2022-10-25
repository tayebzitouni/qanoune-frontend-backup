import React from 'react'
import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/auth/mapToProps'
import CustomNavbar from 'src/components/UI/CustomNavbar'
import LoginProForm from 'src/Layouts/Auth/LoginForm/LoginForm'
import Footer from 'src/components/Footer/Footer'

const Login = ({ onLogin, loginStatus, loading, token, user }) => {
  return (
    <div className='body_wrapper blue_background'>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <LoginProForm
        onLogin={onLogin}
        loginStatus={loginStatus}
        loading={loading}
        token={token}
        user={user}
      />
      <Footer />
    </div>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(Login)
