import { DISPLAY_NOTIFICACTION } from './constants';

export const initialState = {
  notification: {
    type: '',
    message: '',
  },
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case DISPLAY_NOTIFICACTION:
      return {
        notification: action.notification,
      };
    default:
      return state;
  }
};

export default reducer;
