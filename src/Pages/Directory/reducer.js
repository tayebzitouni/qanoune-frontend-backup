import {
  FETCH_ACCOUNTS_START,
  FETCH_ACCOUNTS_SUCCESS,
  FETCH_ACCOUNTS_FAILED,
  GET_ACCOUNT_START,
  GET_ACCOUNT_SUCCESS,
  GET_ACCOUNT_FAILED,
  FETCH_SKILLS_START,
  FETCH_SKILLS_SUCCESS,
  FETCH_SKILLS_FAILED,
  INCREMENT_PHONE_CLICK_START,
  INCREMENT_PHONE_CLICK_SUCCESS,
  INCREMENT_PHONE_CLICK_FAILED,
  INCREMENT_VISIT_START,
  INCREMENT_VISIT_SUCCESS,
  INCREMENT_VISIT_FAILED,
} from './constants';

export const initialState = {
  accounts: [],
  totalAccounts: 0,
  loading: false
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_ACCOUNTS_START:
      return {
        ...state,
        loading: false
      };
    case FETCH_ACCOUNTS_SUCCESS:
      return {
        ...state,
        accounts: action.accounts,
        totalAccounts: action.totalAccounts,
        loading: true
      };
    case FETCH_ACCOUNTS_FAILED:
      return {
        ...state,
        loading: false
      };

    case GET_ACCOUNT_START:
      return {
        ...state,
        loading: true
      };
    case GET_ACCOUNT_SUCCESS:
      return {
        ...state,
        account: action.account,
        loading: false
      };
    case GET_ACCOUNT_FAILED:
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

    case INCREMENT_PHONE_CLICK_START:
      return {
        ...state,
        loading: true
      };
    case INCREMENT_PHONE_CLICK_SUCCESS:
      return {
        ...state,
        loading: false
      };
    case INCREMENT_PHONE_CLICK_FAILED:
      return {
        ...state,
        loading: false
      };

    case INCREMENT_VISIT_START:
      return {
        ...state,
        loading: true
      };
    case INCREMENT_VISIT_SUCCESS:
      return {
        ...state,
        loading: false
      };
    case INCREMENT_VISIT_FAILED:
      return {
        ...state,
        loading: false
      };

    default:
      return state;
  }
};

export default reducer;
