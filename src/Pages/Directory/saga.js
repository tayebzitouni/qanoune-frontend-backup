import { put, takeEvery } from 'redux-saga/effects';
import {
  fetchAccountsSuccess,
  fetchAccountsFailed,
  getAccountSuccess,
  getAccountFailed,
  fetchSkillsSuccess,
  fetchSkillsFailed,
  incrementPhoneClickFailed,
  incrementPhoneClickSuccess,
  incrementVisitFailed,
  incrementVisitSuccess,
} from './actions';
import {
  FETCH_ACCOUNTS_START,
  GET_ACCOUNT_START,
  FETCH_SKILLS_START,
  INCREMENT_PHONE_CLICK_START,
  INCREMENT_VISIT_START,
} from './constants';
import {
  fetchAccounts,
  getAccount,
  fetchSkills,
  incrementPhoneClick,
  incrementVisit,
} from './services';

export function* fetchAccountsSaga(params) {
  try {
    const response = yield fetchAccounts(params.pagination);
    yield put(
      fetchAccountsSuccess(
        response.data.list,
        response.data.count ? response.data.count : response.data.list.length
      )
    );
  } catch (error) {
    yield put(fetchAccountsFailed());
  }
}

export function* getAccountSaga(params) {
  try {
    const response = yield getAccount(params.id);
    yield put(getAccountSuccess(response.data));
  } catch (error) {
    yield put(getAccountFailed());
  }
}

export function* fetchSkillsSaga() {
  try {
    const response = yield fetchSkills();
    yield put(
      fetchSkillsSuccess(
        response.data.list,
        response.data.count ? response.data.count : response.data.list.length
      )
    );
  } catch (error) {
    yield put(fetchSkillsFailed());
  }
}

export function* incrementPhoneClickSaga(params) {
  try {
    const response = yield incrementPhoneClick(params.id);
    yield put(incrementPhoneClickSuccess(response.data));
  } catch (error) {
    yield put(incrementPhoneClickFailed());
  }
}

export function* incrementVisitSaga(params) {
  try {
    const response = yield incrementVisit(params.id);
    yield put(incrementVisitSuccess(response.data));
  } catch (error) {
    yield put(incrementVisitFailed());
  }
}

export function* watchAccount() {
  yield takeEvery(FETCH_ACCOUNTS_START, fetchAccountsSaga);
  yield takeEvery(GET_ACCOUNT_START, getAccountSaga);
  yield takeEvery(FETCH_SKILLS_START, fetchSkillsSaga);
  yield takeEvery(INCREMENT_PHONE_CLICK_START, incrementPhoneClickSaga);
  yield takeEvery(INCREMENT_VISIT_START, incrementVisitSaga);
}
