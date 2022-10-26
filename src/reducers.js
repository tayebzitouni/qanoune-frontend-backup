/**
 *  * Combine all reducers in this file and export the combined reducers.
 */
import { combineReducers } from 'redux'
import { directoryReducer } from './stores/directory'
import { blogReducer } from './stores/blog'
import { authReducer } from './stores/auth'
import { serviceReducer } from './stores/services'

export default function createReducer() {
  const rootReducer = combineReducers({
    blog: blogReducer,
    directory: directoryReducer,
    auth: authReducer,
    services: serviceReducer,
  })
  return rootReducer
}
