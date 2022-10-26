import {
  registerStart,
  loginStart,
  fetchProPlansStart,
  resetPasswordStart,
  forgotPasswordStart,
  toggleResetSuccessModal,
  toggleSignupSuccessModal,
} from './actions'
import {
  fetchCountriesStart,
  fetchProfessionsStart,
} from '../directory/actions'

export const mapStateToProps = (state, ownProps) => {
  return {
    signupSuccessModal: state.auth.signupSuccessModal,
    resetSuccessModal: state.auth.resetSuccessModal,
    proPlans: state.auth.plans,
    countries: state.directory.countries,
    cities: state.directory.cities,
    professions: state.directory.professions,
    registerStatus: state.auth.registerStatus,
    loginStatus: state.auth.loginStatus,
    resetPasswordStatus: state.auth.resetPasswordStatus,
    forgotPasswordStatus: state.auth.forgotPasswordStatus,
    user: state.auth.user,
    token: state.auth.token,
    resetToken: ownProps.resetToken,
  }
}

export const mapDispatchToProps = (dispatch) => {
  return {
    onRegister: (registerData) => dispatch(registerStart(registerData)),
    onLogin: (loginData) => dispatch(loginStart(loginData)),
    fetchCountries: () => dispatch(fetchCountriesStart()),
    fetchProfessions: () => dispatch(fetchProfessionsStart()),
    toggleSignupSuccessModal: (value) =>
      dispatch(toggleSignupSuccessModal(value)),
    toggleResetSuccessModal: (value) =>
      dispatch(toggleResetSuccessModal(value)),
    onResetPassword: (resetData) => dispatch(resetPasswordStart(resetData)),
    onForgotPassword: (forgotData) => dispatch(forgotPasswordStart(forgotData)),
    onFetchProPlans: (filter) => dispatch(fetchProPlansStart(filter)),
  }
}
