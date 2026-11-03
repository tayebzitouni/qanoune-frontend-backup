import client from '@/axios'

/*
 * What a cabinet's statistics count: its profile opened, its phone number tapped.
 *
 * Fire and forget. A visitor must never wait for, or be told about, a counter, so
 * every call swallows its own failure. The server decides what counts: one visit
 * per person per half hour, a few taps (see AccountService.recordEngagement).
 * Nothing is counted for a demo profile (it is not a cabinet) nor for a cabinet
 * looking at its own page.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const REMEMBER_PREFIX = 'qanoune:visit:'

/** Whether this page was already counted in this browser session. */
const alreadyCounted = (id: string): boolean => {
  try {
    return window.sessionStorage.getItem(`${REMEMBER_PREFIX}${id}`) === '1'
  } catch {
    return false
  }
}

const remember = (id: string): void => {
  try {
    window.sessionStorage.setItem(`${REMEMBER_PREFIX}${id}`, '1')
  } catch {
    // Private mode: the server's own bound still holds.
  }
}

const send = async (path: string, id: string): Promise<void> => {
  try {
    await client.put(`/accounts/${path}/${id}`)
  } catch {
    // A counter is never worth an error on the page.
  }
}

const EngagementAPI = {
  /** The profile of this cabinet was opened. */
  recordVisit: async (id: string, ownAccountId?: string | null) => {
    if (!UUID.test(id) || id === ownAccountId || alreadyCounted(id)) return
    remember(id)
    await send('visitCount', id)
  },

  /** Someone tapped the phone number of this cabinet. */
  recordPhoneClick: async (id: string, ownAccountId?: string | null) => {
    if (!UUID.test(id) || id === ownAccountId) return
    await send('phoneClickCount', id)
  },
}

export default EngagementAPI
