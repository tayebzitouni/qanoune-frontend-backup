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
  FETCH_COUNTRIES_START,
  FETCH_COUNTRIES_SUCCESS,
  FETCH_COUNTRIES_FAILED,
  FETCH_PROFESSIONS_FAILED,
  FETCH_PROFESSIONS_START,
  FETCH_PROFESSIONS_SUCCESS,
  INCREMENT_PHONE_CLICK_START,
  INCREMENT_PHONE_CLICK_SUCCESS,
  INCREMENT_PHONE_CLICK_FAILED,
  INCREMENT_VISIT_START,
  INCREMENT_VISIT_SUCCESS,
  INCREMENT_VISIT_FAILED,
  SET_FILTER,
} from './constants'

// Fetch All Accounts
export function fetchAccountsStart(pagination) {
  return {
    type: FETCH_ACCOUNTS_START,
    pagination,
  }
}
export function fetchAccountsSuccess(list, count) {
  return {
    type: FETCH_ACCOUNTS_SUCCESS,
    accounts: list,
    totalAccounts: count,
  }
}
export function fetchAccountsFailed() {
  return {
    type: FETCH_ACCOUNTS_FAILED,
  }
}

// Get Account by ID
export function getAccountStart(id) {
  return {
    type: GET_ACCOUNT_START,
    id,
  }
}
export function getAccountSuccess(account) {
  return {
    type: GET_ACCOUNT_SUCCESS,
    account: account,
  }
}
export function getAccountFailed() {
  return {
    type: GET_ACCOUNT_FAILED,
  }
}

// fetch skills list
export function fetchSkillsStart() {
  return {
    type: FETCH_SKILLS_START,
  }
}
export function fetchSkillsSuccess(skills) {
  return {
    type: FETCH_SKILLS_SUCCESS,
    skills: skills,
  }
}
export function fetchSkillsFailed() {
  return {
    type: FETCH_SKILLS_FAILED,
  }
}
// fetch countries list
export function fetchCountriesStart() {
  return {
    type: FETCH_COUNTRIES_START,
  }
}
export function fetchCountriesSuccess(countries) {
  return {
    type: FETCH_COUNTRIES_SUCCESS,
    countries: countries,
  }
}
export function fetchCountriesFailed() {
  return {
    type: FETCH_COUNTRIES_FAILED,
  }
}
// fetch professions list
export function fetchProfessionsStart() {
  return {
    type: FETCH_PROFESSIONS_START,
  }
}
export function fetchProfessionsSuccess(professions) {
  return {
    type: FETCH_PROFESSIONS_SUCCESS,
    professions,
  }
}
export function fetchProfessionsFailed() {
  return {
    type: FETCH_PROFESSIONS_FAILED,
  }
}

// increment phone click
export function incrementPhoneClickStart(id) {
  return {
    type: INCREMENT_PHONE_CLICK_START,
    id,
  }
}
export function incrementPhoneClickSuccess() {
  return {
    type: INCREMENT_PHONE_CLICK_SUCCESS,
  }
}
export function incrementPhoneClickFailed() {
  return {
    type: INCREMENT_PHONE_CLICK_FAILED,
  }
}

// increment visit count
export function incrementVisitStart(id) {
  return {
    type: INCREMENT_VISIT_START,
    id,
  }
}
export function incrementVisitSuccess() {
  return {
    type: INCREMENT_VISIT_SUCCESS,
  }
}
export function incrementVisitFailed() {
  return {
    type: INCREMENT_VISIT_FAILED,
  }
}
export function setFilters(filters) {
  return {
    type: SET_FILTER,
    filters,
  }
}
