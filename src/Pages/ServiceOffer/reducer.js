import {
  FETCH_CLIENT_PLANS_START,
  FETCH_CLIENT_PLANS_SUCCESS,
  FETCH_CLIENT_PLANS_FAILED,
  CREATE_CLIENT_START,
  CREATE_CLIENT_SUCCESS,
  CREATE_CLIENT_FAILED,
} from './constants';

export const initialState = {
  homeArticles: [],
  loading: false
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_CLIENT_PLANS_START:
      return {
        ...state,
        loading: true
      };
    case FETCH_CLIENT_PLANS_SUCCESS:
      return {
        ...state,
        plans: action.plans,
        loading: false
      };
    case FETCH_CLIENT_PLANS_FAILED:
      return {
        ...state,
        loading: false
      };

    case CREATE_CLIENT_START:
      return {
        ...state,
        loading: true,
        createClientStatus: null
      };
    case CREATE_CLIENT_SUCCESS:
      return {
        ...state,
        client: action.client,
        loading: false,
        createClientStatus: true
      };
    case CREATE_CLIENT_FAILED:
      return {
        ...state,
        loading: false,
        createClientStatus: false
      };

    default:
      return state;
  }
};

export default reducer;
