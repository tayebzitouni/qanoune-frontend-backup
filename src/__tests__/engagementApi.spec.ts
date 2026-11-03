import { beforeEach, describe, expect, it, vi } from 'vitest'

const put = vi.hoisted(() => vi.fn())
vi.mock('@/axios', () => ({ default: { put } }))

const ID = '3f2504e0-4f89-11d3-9a0c-0305e82c3301'

const load = async () => (await import('@/api/engagement.api')).default

describe('counting a cabinet’s visits and phone taps', () => {
  beforeEach(() => {
    put.mockReset()
    put.mockResolvedValue({ data: { counted: true } })
    window.sessionStorage.clear()
  })

  it('counts a visit once per browser session', async () => {
    const api = await load()
    await api.recordVisit(ID)
    await api.recordVisit(ID)
    expect(put).toHaveBeenCalledTimes(1)
    expect(put).toHaveBeenCalledWith(`/accounts/visitCount/${ID}`)
  })

  it('counts a visit to each cabinet on its own', async () => {
    const api = await load()
    await api.recordVisit(ID)
    await api.recordVisit('9b2c1f4a-7a1d-4d52-8f2e-1c3d5e7f9a0b')
    expect(put).toHaveBeenCalledTimes(2)
  })

  it('counts every tap on a phone number (the server bounds them)', async () => {
    const api = await load()
    await api.recordPhoneClick(ID)
    await api.recordPhoneClick(ID)
    expect(put).toHaveBeenCalledTimes(2)
    expect(put).toHaveBeenCalledWith(`/accounts/phoneClickCount/${ID}`)
  })

  it('counts nothing for a demo profile, an unknown id or the cabinet itself', async () => {
    const api = await load()
    await api.recordVisit('demo-nabil-sahoui')
    await api.recordPhoneClick('demo-nabil-sahoui')
    await api.recordVisit('not-an-id')
    await api.recordVisit(ID, ID)
    await api.recordPhoneClick(ID, ID)
    expect(put).not.toHaveBeenCalled()
  })

  it('never lets a failed count reach the page', async () => {
    put.mockRejectedValue(new Error('network'))
    const api = await load()
    await expect(api.recordVisit(ID)).resolves.toBeUndefined()
    await expect(api.recordPhoneClick(ID)).resolves.toBeUndefined()
  })
})
