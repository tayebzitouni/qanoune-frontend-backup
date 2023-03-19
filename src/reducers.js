/**
 *  * Combine all reducers in this file and export the combined reducers.
 */
import { combineReducers } from 'redux'

import { authReducer } from './stores/auth'
import { serviceReducer } from './stores/services'

export default function createReducer() {
  const rootReducer = combineReducers({
    auth: authReducer,
    services: serviceReducer,
  })
  return rootReducer
}
