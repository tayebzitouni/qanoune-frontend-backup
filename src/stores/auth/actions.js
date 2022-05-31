import {
  LOGIN_START,
  LOGIN_SUCCESS,
  LOGIN_FAILED,
  REGISTER_START,
  REGISTER_SUCCESS,
  REGISTER_FAILED,
  RESET_PASSWORD_START,
  RESET_PASSWORD_SUCCESS,
  RESET_PASSWORD_FAILED,
  FORGOT_PASSWORD_START,
  FORGOT_PASSWORD_SUCCESS,
  FORGOT_PASSWORD_FAILED,
  FETCH_PRO_PLANS_START,
  FETCH_PRO_PLANS_SUCCESS,
  FETCH_PRO_PLANS_FAILED,
  TOGGLE_SUCCESS_MODAL,
  TOGGLE_RESET_MODAL,
} from './constants'

// Signup
export function registerStart(data) {
  return {
    type: REGISTER_START,
    data,
  }
}
export function registerSuccess(data) {
  return {
    type: REGISTER_SUCCESS,
    user: data,
    registerStatus: true,
  }
}
export function registerFailed() {
  return {
    type: REGISTER_FAILED,
    registerStatus: false,
  }
}

// Login
export function loginStart(data) {
  return {
    type: LOGIN_START,
    data,
  }
}
export function loginSuccess(data) {
  return {
    type: LOGIN_SUCCESS,
    user: data,
    loginStatus: true,
  }
}
export function loginFailed() {
  return {
    type: LOGIN_FAILED,
    loginStatus: false,
  }
}

// reset password
export function resetPasswordStart(data) {
  return {
    type: RESET_PASSWORD_START,
    data,
  }
}
export function resetPasswordSuccess(data) {
  return {
    type: RESET_PASSWORD_SUCCESS,
    user: data,
  }
}
export function resetPasswordFailed() {
  return {
    type: RESET_PASSWORD_FAILED,
  }
}

// forgot password
export function forgotPasswordStart(data) {
  return {
    type: FORGOT_PASSWORD_START,
    data,
  }
}
export function forgotPasswordSuccess(data) {
  return {
    type: FORGOT_PASSWORD_SUCCESS,
    user: data,
  }
}
export function forgotPasswordFailed() {
  return {
    type: FORGOT_PASSWORD_FAILED,
  }
}

// fetch Plans by ID
export function fetchProPlansStart(filter) {
  return {
    type: FETCH_PRO_PLANS_START,
    filter,
  }
}
export function fetchProPlansSuccess(plans) {
  return {
    type: FETCH_PRO_PLANS_SUCCESS,
    plans: plans,
  }
}
export function fetchProPlansFailed() {
  return {
    type: FETCH_PRO_PLANS_FAILED,
  }
}

export function toggleSignupSuccessModal(value) {
  return {
    value,
    type: TOGGLE_SUCCESS_MODAL,
  }
}
export function toggleResetSuccessModal(value) {
  return {
    value,
    type: TOGGLE_RESET_MODAL,
  }
}
