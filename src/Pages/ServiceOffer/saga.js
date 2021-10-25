import { put, takeEvery } from 'redux-saga/effects';
import { displayNotification } from 'src/components/Notification';

import {
  fetchClientPlansFailed,
  fetchClientPlansSuccess,
  createClientFailed,
  createClientSuccess
} from './actions';

import { FETCH_CLIENT_PLANS_START, CREATE_CLIENT_START } from './constants';
import { fetchClientPlans, createClientService } from './services';

export function* fetchClientPlansSaga(params) {
  try {
    const response = yield fetchClientPlans(params.filter);
    yield put(fetchClientPlansSuccess(response.data));
  } catch (error) {
    yield put(fetchClientPlansFailed());
  }
}

export function* createClientSaga(params) {
  try {
    const client = yield createClientService(params.data);
    yield put(createClientSuccess(client));
  } catch (error) {
    yield put(createClientFailed(null, error));
  }
}

export function* watchServiceOffer() {
  yield takeEvery(FETCH_CLIENT_PLANS_START, fetchClientPlansSaga);
  yield takeEvery(CREATE_CLIENT_START, createClientSaga);
}
