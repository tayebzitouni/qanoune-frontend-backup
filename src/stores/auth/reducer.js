import {
  LOGIN_START,
  LOGIN_SUCCESS,
  LOGIN_FAILED,
  REGISTER_START,
  REGISTER_SUCCESS,
  REGISTER_FAILED,
  FETCH_PRO_PLANS_START,
  FETCH_PRO_PLANS_SUCCESS,
  FETCH_PRO_PLANS_FAILED,
  RESET_PASSWORD_START,
  RESET_PASSWORD_SUCCESS,
  RESET_PASSWORD_FAILED,
  FORGOT_PASSWORD_START,
  FORGOT_PASSWORD_SUCCESS,
  FORGOT_PASSWORD_FAILED,
  TOGGLE_SUCCESS_MODAL,
  TOGGLE_RESET_MODAL,
} from './constants'

export const initialState = {
  homeArticles: [],
  loading: false,
  signupSuccessModal: false,
  resetSuccessModal: false,
}

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case REGISTER_START:
      return {
        ...state,
        loading: true,
        registerStatus: null,
      }
    case REGISTER_SUCCESS:
      return {
        ...state,
        loading: false,
        registerStatus: true,
      }
    case REGISTER_FAILED:
      return {
        ...state,
        loading: false,
        registerStatus: false,
      }

    case LOGIN_START:
      return {
        ...state,
        loading: true,
      }
    case LOGIN_SUCCESS:
      return {
        ...state,
        user: action.user.user,
        token: action.user.token,
        loading: false,
        loginStatus: true,
      }
    case LOGIN_FAILED:
      return {
        ...state,
        loading: false,
        loginStatus: false,
      }

    case RESET_PASSWORD_START:
      return {
        ...state,
        loading: true,
      }
    case RESET_PASSWORD_SUCCESS:
      return {
        ...state,
        loading: false,
        resetPasswordStatus: true,
      }
    case RESET_PASSWORD_FAILED:
      return {
        ...state,
        loading: false,
        resetPasswordStatus: false,
      }

    case FORGOT_PASSWORD_START:
      return {
        ...state,
        loading: true,
        forgotPasswordStatus: 'pending',
      }
    case FORGOT_PASSWORD_SUCCESS:
      return {
        ...state,
        loading: false,
        forgotPasswordStatus: 'success',
      }
    case FORGOT_PASSWORD_FAILED:
      return {
        ...state,
        loading: false,
        forgotPasswordStatus: 'failed',
      }

    case FETCH_PRO_PLANS_START:
      return {
        ...state,
        loading: true,
      }
    case FETCH_PRO_PLANS_SUCCESS:
      return {
        ...state,
        plans: action.plans,
        loading: false,
      }
    case FETCH_PRO_PLANS_FAILED:
      return {
        ...state,
        loading: false,
      }
    case TOGGLE_SUCCESS_MODAL:
      return {
        ...state,
        signupSuccessModal: action.value || !state.signupSuccessModal,
      }
    case TOGGLE_RESET_MODAL:
      return {
        ...state,
        resetSuccessModal: action.value || !state.resetSuccessModal,
      }

    default:
      return state
  }
}

export default reducer
