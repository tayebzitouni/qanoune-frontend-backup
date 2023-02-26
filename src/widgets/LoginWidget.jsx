import { connect } from 'react-redux'

import LoginProForm from '@/Layouts/Auth/LoginForm/LoginForm'
import { mapDispatchToProps, mapStateToProps } from '@/stores/auth/mapToProps'

const Login = ({ onLogin, loginStatus, loading, token, user }) => {
  return (
    <LoginProForm
      onLogin={onLogin}
      loginStatus={loginStatus}
      loading={loading}
      token={token}
      user={user}
    />
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(Login)
