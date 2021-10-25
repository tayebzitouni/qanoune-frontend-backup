import { DISPLAY_NOTIFICACTION } from './constants';

export function displayNotification(notification) {
  return {
    type: DISPLAY_NOTIFICACTION,
    notification,
  };
}
