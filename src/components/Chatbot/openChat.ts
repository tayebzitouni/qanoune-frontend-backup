/*
 * Lets any page open the Qanoune Connect assistant without importing it: the
 * widget (mounted once in the shared layout) listens for this event.
 */
export const OPEN_CHAT_EVENT = 'qanoune:open-chat'

export const openChat = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT))
  }
}
