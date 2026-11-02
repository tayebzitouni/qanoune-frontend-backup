import type { NextApiRequest, NextApiResponse } from 'next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import handler from '@/pages/api/booking/[...path]'

const session = vi.hoisted(() => ({
  cookie: { token: 'secret-token' } as null | { token: string },
}))

vi.mock('@/server/session', () => ({
  privateApiUrl: () => 'http://api.test/api/v1',
  readSession: () => session.cookie,
}))

const UUID = '3f2504e0-4f89-11d3-9a0c-0305e82c3301'

const call = async (
  method: string,
  path: string[],
  body: unknown = undefined,
) => {
  const sent: {
    status?: number
    body?: unknown
    headers: Record<string, string>
  } = { headers: {} }
  const res = {
    status(code: number) {
      sent.status = code
      return res
    },
    setHeader(name: string, value: string) {
      sent.headers[name] = value
      return res
    },
    json(payload: unknown) {
      sent.body = payload
      return res
    },
    send(payload: unknown) {
      sent.body = payload
      return res
    },
  }
  await handler(
    {
      method,
      query: { path },
      url: `/api/booking/${path.join('/')}`,
      body,
    } as unknown as NextApiRequest,
    res as unknown as NextApiResponse,
  )
  return sent
}

const upstream = vi.fn()

beforeEach(() => {
  session.cookie = { token: 'secret-token' }
  upstream.mockReset()
  upstream.mockResolvedValue({
    status: 200,
    text: async () => '{"ok":true}',
    headers: { get: () => 'application/json' },
  })
  vi.stubGlobal('fetch', upstream)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('the booking proxy and event registration', () => {
  it('forwards the three registration routes with the visitor’s token', async () => {
    expect((await call('GET', ['event-registrations', 'mine'])).status).toBe(
      200,
    )
    expect(
      (await call('GET', ['event-registrations', 'event', UUID])).status,
    ).toBe(200)
    expect(
      (await call('POST', ['event-registrations', 'event', UUID], {})).status,
    ).toBe(200)
    expect(upstream).toHaveBeenCalledTimes(3)
    upstream.mock.calls.forEach(([, init]) => {
      expect(init.headers.authorization).toBe('Bearer secret-token')
    })
    expect(upstream.mock.calls[2][0]).toBe(
      `http://api.test/api/v1/event-registrations/event/${UUID}`,
    )
  })

  it('refuses the team’s routes and anything else under the prefix', async () => {
    const refused: [string, string[]][] = [
      ['GET', ['event-registrations', 'admin', 'event', UUID]],
      ['PUT', ['event-registrations', 'admin', UUID, 'status']],
      ['DELETE', ['event-registrations', 'event', UUID]],
      ['PUT', ['event-registrations', 'event', UUID]],
      ['GET', ['event-registrations']],
      ['GET', ['event-registrations', 'event', 'not-a-uuid']],
      ['GET', ['event-registrations', 'event', UUID, 'extra']],
      ['POST', ['event-registrations', 'mine']],
    ]
    // eslint-disable-next-line no-restricted-syntax
    for (const [method, path] of refused) {
      // eslint-disable-next-line no-await-in-loop
      const sent = await call(method, path)
      expect(sent.status, `${method} ${path.join('/')}`).toBe(404)
    }
    expect(upstream).not.toHaveBeenCalled()
  })

  it('answers 401 to a visitor who is not signed in, without calling the back end', async () => {
    session.cookie = null
    const sent = await call('POST', ['event-registrations', 'event', UUID], {})
    expect(sent.status).toBe(401)
    expect(upstream).not.toHaveBeenCalled()
  })

  it('does not stop a browser from sending an amount, but the back end ignores it', async () => {
    // The proxy only forwards; refusing the price is the back end's job (its own
    // test shows the controller reads nothing from the body). What matters here is
    // that the proxy never adds one.
    await call('POST', ['event-registrations', 'event', UUID], { amount: 1 })
    const [, init] = upstream.mock.calls[0]
    expect(JSON.parse(init.body)).toEqual({ amount: 1 })
  })
})

describe('the booking proxy and the messaging', () => {
  it('forwards a message and the sent ones, with the visitor’s token', async () => {
    expect(
      (await call('POST', ['messages'], { professionalId: UUID })).status,
    ).toBe(200)
    expect((await call('GET', ['messages', 'mine'])).status).toBe(200)
    expect(upstream).toHaveBeenCalledTimes(2)
    upstream.mock.calls.forEach(([, init]) => {
      expect(init.headers.authorization).toBe('Bearer secret-token')
    })
    expect(upstream.mock.calls[0][0]).toBe('http://api.test/api/v1/messages')
  })

  it('refuses anything wider than those two routes', async () => {
    const refused: [string, string[]][] = [
      ['GET', ['messages']],
      ['DELETE', ['messages', 'mine']],
      ['POST', ['messages', 'mine']],
      ['POST', ['messages', 'extra']],
      ['PUT', ['messages']],
    ]
    // eslint-disable-next-line no-restricted-syntax
    for (const [method, path] of refused) {
      // eslint-disable-next-line no-await-in-loop
      const sent = await call(method, path)
      expect(sent.status, `${method} ${path.join('/')}`).toBe(404)
    }
    expect(upstream).not.toHaveBeenCalled()
  })

  it('needs a signed-in visitor: without a session nothing reaches the back end', async () => {
    session.cookie = null
    const sent = await call('POST', ['messages'], { professionalId: UUID })
    expect(sent.status).toBe(401)
    expect(upstream).not.toHaveBeenCalled()
  })
})
