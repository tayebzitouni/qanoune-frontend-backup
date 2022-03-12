import {
  registerStart,
  loginStart,
  fetchProPlansStart,
  resetPasswordStart,
  forgotPasswordStart,
} from './actions'
import {
  fetchCountriesStart,
  fetchProfessionsStart,
} from '../directory/actions'

export const mapStateToProps = (state) => {
  return {
    proPlans: state.auth.plans,
    countries: state.directory.countries,
    professions: state.directory.professions,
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
    fetchCountries: () => dispatch(fetchCountriesStart()),
    fetchProfessions: () => dispatch(fetchProfessionsStart()),
    onResetPassword: (resetData) => dispatch(resetPasswordStart(resetData)),
    onForgotPassword: (forgotData) => dispatch(forgotPasswordStart(forgotData)),
    onFetchProPlans: (filter) => dispatch(fetchProPlansStart(filter)),
  }
}
