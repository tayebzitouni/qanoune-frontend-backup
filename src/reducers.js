/**
 *  * Combine all reducers in this file and export the combined reducers.
 */
import { combineReducers } from 'redux';
import { blogReducer } from './Pages/Blog';
import { accountReducer } from './Pages/Directory';
import { homeReducer } from './Pages/Home';
import { authReducer } from './Pages/Auth';
import { serviceOfferReducer } from './Pages/ServiceOffer';

export default function createReducer() {
  const rootReducer = combineReducers({
    blog: blogReducer,
    account: accountReducer,
    home: homeReducer,
    auth: authReducer,
    serviceOffer: serviceOfferReducer
  });
  return rootReducer;
}
