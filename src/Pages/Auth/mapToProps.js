import {
  registerStart,
  loginStart,
  fetchProPlansStart,
  resetPasswordStart,
  forgotPasswordStart
} from './actions';

export const mapStateToProps = (state) => {
  return {
    proPlans: state.auth.plans,
    registerStatus: state.auth.registerStatus,
    loginStatus: state.auth.loginStatus,
    resetPasswordStatus: state.auth.resetPasswordStatus,
    forgotPasswordStatus: state.auth.forgotPasswordStatus,
    user: state.auth.user,
    token: state.auth.token
  };
};

export const mapDispatchToProps = (dispatch) => {
  return {
    onRegister: (registerData) => dispatch(registerStart(registerData)),
    onLogin: (loginData) => dispatch(loginStart(loginData)),
    onResetPassword: (resetData) => dispatch(resetPasswordStart(resetData)),
    onForgotPassword: (forgotData) => dispatch(forgotPasswordStart(forgotData)),
    onFetchProPlans: (filter) => dispatch(fetchProPlansStart(filter))
  };
};
