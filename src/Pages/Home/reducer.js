import {
  FETCH_HOME_ARTICLES_START,
  FETCH_HOME_ARTICLES_SUCCESS,
  FETCH_HOME_ARTICLES_FAILED,
  FETCH_SKILLS_START,
  FETCH_SKILLS_SUCCESS,
  FETCH_SKILLS_FAILED,
  SEND_SERVICE_REQUEST_START,
  SEND_SERVICE_REQUEST_SUCCESS,
  SEND_SERVICE_REQUEST_FAILED
} from './constants';

export const initialState = {
  homeArticles: [],
  loading: false
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_HOME_ARTICLES_START:
      return {
        ...state,
        loading: true
      };
    case FETCH_HOME_ARTICLES_SUCCESS:
      return {
        ...state,
        homeArticles: action.homeArticles,
        loading: false
      };
    case FETCH_HOME_ARTICLES_FAILED:
      return {
        ...state,
        loading: false
      };

    case FETCH_SKILLS_START:
      return {
        ...state,
        loading: true
      };
    case FETCH_SKILLS_SUCCESS:
      return {
        ...state,
        skills: action.skills,
        loading: false
      };
    case FETCH_SKILLS_FAILED:
      return {
        ...state,
        loading: false
      };

    case SEND_SERVICE_REQUEST_START:
      return {
        ...state,
        loading: true
      };
    case SEND_SERVICE_REQUEST_SUCCESS:
      return {
        ...state,
        loading: false,
        serviceRequestStatus: true
      };
    case SEND_SERVICE_REQUEST_FAILED:
      return {
        ...state,
        loading: false,
        serviceRequestStatus: false
      };

    default:
      return state;
  }
};

export default reducer;
