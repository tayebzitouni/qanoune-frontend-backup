import {
  registerStart,
  loginStart,
  fetchProPlansStart,
  resetPasswordStart,
  forgotPasswordStart,
  toggleResetSuccessModal,
  toggleSignupSuccessModal,
} from './actions'

export const mapStateToProps = (state) => {
  return {
    signupSuccessModal: state.auth.signupSuccessModal,
    resetSuccessModal: state.auth.resetSuccessModal,
    proPlans: state.auth.plans,
    registerStatus: state.auth.registerStatus,
    loginStatus: state.auth.loginStatus,
    resetPasswordStatus: state.auth.resetPasswordStatus,
    forgotPasswordStatus: state.auth.forgotPasswordStatus,
    user: state.auth.user,
    token: state.auth.token,
  }
}

export const mapDispatchToProps = (dispatch) => {
  return {
    onRegister: (registerData) => dispatch(registerStart(registerData)),
    onLogin: (loginData) => dispatch(loginStart(loginData)),
    toggleSignupSuccessModal: (value) =>
      dispatch(toggleSignupSuccessModal(value)),
    toggleResetSuccessModal: (value) =>
      dispatch(toggleResetSuccessModal(value)),
    onResetPassword: (resetData) => dispatch(resetPasswordStart(resetData)),
    onForgotPassword: (forgotData) => dispatch(forgotPasswordStart(forgotData)),
    onFetchProPlans: (filter) => dispatch(fetchProPlansStart(filter)),
  }
}
