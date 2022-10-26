import { connect } from 'react-redux'
import LoginProForm from 'src/Layouts/Auth/LoginForm/LoginForm'
import { mapDispatchToProps, mapStateToProps } from 'src/stores/auth/mapToProps'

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
