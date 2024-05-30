import { vi } from 'vitest'

const matchMediaMock = () => ({
  maches: false,
  addListener: () => {},
  removeListener: () => {},
})
window.matchMedia = vi.fn().mockImplementation(matchMediaMock)

const intersectionObserverMock = () => ({
  observe: () => null,
  unobserve: () => null,
  disconnect: () => null,
})
window.IntersectionObserver = vi
  .fn()
  .mockImplementation(intersectionObserverMock)

vi.mock('next/router', () => vi.importActual('next-router-mock'))
