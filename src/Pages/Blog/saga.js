import { put, takeEvery } from 'redux-saga/effects';
import {
  fetchBlogsSuccess,
  fetchBlogsFailed,
  getBlogSuccess,
  getBlogFailed,
  fetchCategoriesSuccess,
  fetchCategoriesFailed,
  fetchTagsSuccess,
  fetchTagsFailed,
  addCommentSuccess,
  addCommentFailed,
} from './actions';
import {
  FETCH_BLOGS_START,
  GET_BLOG_START,
  FETCH_CATEGORIES_START,
  FETCH_TAGS_START,
  ADD_COMMENT_START,
} from './constants';
import {
  fetchBlogs,
  getBlog,
  fetchCategories,
  fetchTags,
  addComment,
} from './services';
// import { displayNotification } from '../../../components/Notification/actions';

export function* fetchBlogsSaga(params) {
  try {
    const response = yield fetchBlogs(params.pagination);
    yield put(
      fetchBlogsSuccess(
        response.data.list,
        response.data.count ? response.data.count : response.data.list.length,
      ),
    );
  } catch (error) {
    yield put(fetchBlogsFailed());
    // yield put(
    //   displayNotification({
    //     type: 'error',
    //     message: 'Could not fetch blog',
    //   }),
    // );
  }
}

export function* getBlogSaga(params) {
  try {
    const response = yield getBlog(params.id);
    yield put(getBlogSuccess(response.data));
  } catch (error) {
    yield put(getBlogFailed());
  }
}

export function* fetchCategoriesSaga(params) {
  try {
    const response = yield fetchCategories(params.pagination);
    yield put(
      fetchCategoriesSuccess(
        response.data.list,
        response.data.count ? response.data.count : response.data.list.length,
      ),
    );
  } catch (error) {
    yield put(fetchCategoriesFailed());
    // yield put(
    //   displayNotification({
    //     type: 'error',
    //     message: 'Could not fetch Categories',
    //   }),
    // );
  }
}

export function* fetchTagsSaga(params) {
  try {
    const response = yield fetchTags(params.pagination);
    yield put(
      fetchTagsSuccess(
        response.data.list,
        response.data.count ? response.data.count : response.data.list.length,
      ),
    );
  } catch (error) {
    yield put(fetchTagsFailed());
  }
}


export function* addCommentSaga(params) {
  try {
    const comment = yield addComment(params.data);
    yield put(addCommentSuccess(comment));
  } catch (error) {
    yield put(addCommentFailed());
  }
}


export function* watchBlog() {
  yield takeEvery(FETCH_BLOGS_START, fetchBlogsSaga);
  yield takeEvery(GET_BLOG_START, getBlogSaga);
  yield takeEvery(FETCH_CATEGORIES_START, fetchCategoriesSaga);
  yield takeEvery(FETCH_TAGS_START, fetchTagsSaga);
  yield takeEvery(ADD_COMMENT_START, addCommentSaga);
}
