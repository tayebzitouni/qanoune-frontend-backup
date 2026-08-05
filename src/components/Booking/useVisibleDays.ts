import { useEffect, useState } from 'react'

/**
 * How many days of times fit beside the calendar.
 *
 * Decided in JavaScript rather than CSS because the number changes what is
 * fetched and which arrows are live, not merely what is painted. Hiding
 * columns with a media query would leave the strip claiming to show a week
 * while three days were invisible.
 */
const columnsFor = (width: number): number => {
  if (width < 576) return 1
  if (width < 992) return 3
  return 5
}

export const useVisibleDays = (): number => {
  // One column until the browser tells us otherwise: it is the layout that
  // works at any width, so a server render can never be too wide.
  const [columns, setColumns] = useState(1)

  useEffect(() => {
    const measure = () => setColumns(columnsFor(window.innerWidth))
    measure()

    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  return columns
}

export default useVisibleDays
