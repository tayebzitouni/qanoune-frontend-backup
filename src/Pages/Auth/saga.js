import { put, takeEvery } from 'redux-saga/effects';
import { displayNotification } from 'src/components/Notification';
import {
  registerSuccess,
  registerFailed,
  resetPasswordSuccess,
  resetPasswordFailed,
  forgotPasswordSuccess,
  forgotPasswordFailed,
  loginSuccess,
  loginFailed,
  fetchProPlansFailed,
  fetchProPlansSuccess
} from './actions';
import {
  REGISTER_START,
  LOGIN_START,
  RESET_PASSWORD_START,
  FORGOT_PASSWORD_START,
  FETCH_PRO_PLANS_START
} from './constants';
import {
  registerService,
  resetPasswordService,
  forgotPasswordService,
  loginService,
  fetchProPlans
} from './services';

export function* registerSaga(params) {
  try {
    const register = yield registerService(params.data);
    yield put(registerSuccess(register));
  } catch (error) {
    yield put(registerFailed());
    yield put(
      displayNotification({
        type: 'error',
        message: 'Could not register'
      })
    );
  }
}

export function* loginSaga(params) {
  try {
    const login = yield loginService(params.data);
    yield put(loginSuccess(login));
  } catch (error) {
    yield put(loginFailed());
  }
}

export function* fetchProPlansSaga(params) {
  try {
    const response = yield fetchProPlans(params.filter);
    yield put(fetchProPlansSuccess(response.data));
  } catch (error) {
    yield put(fetchProPlansFailed());
  }
}

export function* resetPasswordSaga(params) {
  try {
    const { password, passwordConfirm, resetToken} = params.data
    const resetPassword = yield resetPasswordService({password, passwordConfirm}, resetToken);
    yield put(resetPasswordSuccess(resetPassword));
  } catch (error) {
    yield put(resetPasswordFailed());
    // yield put(
    //   displayNotification({
      //     type: 'error',
    //     message: 'Could not resetPassword'
    //   })
    // );
  }
}

export function* forgotPasswordSaga(params) {
  try {
    const { email } = params.data
    const forgotPassword = yield forgotPasswordService({email});
    yield put(forgotPasswordSuccess(forgotPassword));
  } catch (error) {
    yield put(forgotPasswordFailed());
    // yield put(
    //   displayNotification({
      //     type: 'error',
    //     message: 'Could not forgotPassword'
    //   })
    // );
  }
}

export function* watchAuth() {
  yield takeEvery(REGISTER_START, registerSaga);
  yield takeEvery(LOGIN_START, loginSaga);
  yield takeEvery(RESET_PASSWORD_START, resetPasswordSaga);
  yield takeEvery(FORGOT_PASSWORD_START, forgotPasswordSaga);
  yield takeEvery(FETCH_PRO_PLANS_START, fetchProPlansSaga);
}
