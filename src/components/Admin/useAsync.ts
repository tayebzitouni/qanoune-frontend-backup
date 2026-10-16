import { useCallback, useEffect, useRef, useState } from 'react'

export type Async<T> = {
  data: T | null
  loading: boolean
  error: string
  reload: () => Promise<void>
}

/**
 * Run a loader on mount and whenever its inputs change, keeping the last good
 * answer while a refresh is in flight. An out-of-date answer (a filter changed
 * while the previous one was still loading) is dropped rather than shown.
 */
const useAsync = <T>(
  load: () => Promise<T>,
  deps: React.DependencyList,
  enabled = true,
): Async<T> => {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState('')
  const ticket = useRef(0)

  const run = useCallback(async () => {
    ticket.current += 1
    const mine = ticket.current
    setLoading(true)
    setError('')
    try {
      const result = await load()
      if (mine === ticket.current) setData(result)
    } catch (e) {
      if (mine === ticket.current) {
        setError((e as Error).message || 'Le chargement a échoué.')
      }
    } finally {
      if (mine === ticket.current) setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    if (enabled) run()
  }, [enabled, run])

  return { data, loading, error, reload: run }
}

export default useAsync
