import {
  FETCH_CLIENT_PLANS_START,
  FETCH_CLIENT_PLANS_SUCCESS,
  FETCH_CLIENT_PLANS_FAILED,
  CREATE_CLIENT_START,
  CREATE_CLIENT_SUCCESS,
  CREATE_CLIENT_FAILED,
} from './constants';

// fetch Client Plans
export function fetchClientPlansStart(filter) {
  return {
    type: FETCH_CLIENT_PLANS_START,
    filter
  };
}
export function fetchClientPlansSuccess(plans) {
  return {
    type: FETCH_CLIENT_PLANS_SUCCESS,
    plans: plans
  };
}
export function fetchClientPlansFailed() {
  return {
    type: FETCH_CLIENT_PLANS_FAILED
  };
}


// create Client account
export function createClientStart(data) {
  return {
    type: CREATE_CLIENT_START,
    data
  };
}

export function createClientSuccess(data) {
  return {
    type: CREATE_CLIENT_SUCCESS,
    client: data,
    createClientStatus: true
  };
}

export function createClientFailed() {
  return {
    type: CREATE_CLIENT_FAILED,
    createClientStatus: false
  };
}