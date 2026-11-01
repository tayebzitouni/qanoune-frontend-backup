import client from '@/axios'

/** The unsubscribe link of a campaign mail: the token in it is the authorisation. */
export type UnsubscribeState = { email: string; optedOut: boolean }

const base = (token: string) =>
  `/campaigns/unsubscribe/${encodeURIComponent(token)}`

const UnsubscribeAPI = {
  info: async (token: string): Promise<UnsubscribeState> =>
    (await client.get(`${base(token)}/info`)).data,
  confirm: async (token: string): Promise<UnsubscribeState> =>
    (await client.post(`${base(token)}/confirm`)).data,
  resubscribe: async (token: string): Promise<UnsubscribeState> =>
    (await client.post(`${base(token)}/resubscribe`)).data,
}

export default UnsubscribeAPI
