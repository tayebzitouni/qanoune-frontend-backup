import { put, takeEvery } from 'redux-saga/effects';
import {
  fetchHomeArticlesSuccess,
  fetchHomeArticlesFailed,
  fetchSkillsSuccess,
  fetchSkillsFailed,
  sendServiceRequestSuccess,
  sendServiceRequestFailed,
} from './actions';
import {
  FETCH_HOME_ARTICLES_START,
  FETCH_SKILLS_START,
  SEND_SERVICE_REQUEST_START
} from './constants';
import {
  fetchHomeArticles,
  fetchSkills,
  sendServiceRequest,
} from './services';

export function* fetchHomeArticlesSaga(params) {
  try {
    const response = yield fetchHomeArticles();
    yield put(
      fetchHomeArticlesSuccess(
        response.data
      ),
    );
  } catch (error) {
    yield put(fetchHomeArticlesFailed());
  }
}

export function* fetchSkillsSaga() {
  try {
    const response = yield fetchSkills();
    yield put(
      fetchSkillsSuccess(
        response.data.list,
        response.data.count ? response.data.count : response.data.list.length,
      )
    );
  } catch (error) {
    yield put(fetchSkillsFailed());
  }
}

export function* sendServiceRequestSaga(params) {
  try {
    const sentServiceRequest = yield sendServiceRequest(params.serviceRequest);
    yield put(sendServiceRequestSuccess(sentServiceRequest));
  } catch (error) {
    yield put(sendServiceRequestFailed());
  }
}



export function* watchHome() {
  yield takeEvery(FETCH_HOME_ARTICLES_START, fetchHomeArticlesSaga);
  yield takeEvery(FETCH_SKILLS_START, fetchSkillsSaga);
  yield takeEvery(SEND_SERVICE_REQUEST_START, sendServiceRequestSaga);
}
