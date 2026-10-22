import React from 'react'

export type ChartPoint = { label: string; value: number }

/**
 * A smooth area chart in the cabinet's indigo, drawn in SVG from real numbers.
 *
 * The curve is a Catmull-Rom style spline through the points whose control points
 * are clamped between the two neighbouring values, so it reads like the design's
 * soft line without ever overshooting (a booking count dipping below zero would be
 * a lie). The y-axis starts at zero and runs to a round maximum above the largest
 * value.
 */
const W = 640
const H = 220
const PAD = { top: 16, right: 16, bottom: 28, left: 36 }

const niceMax = (value: number): number => {
  if (value <= 4) return 4
  const step = 10 ** Math.floor(Math.log10(value))
  return Math.ceil(value / step) * step
}

const AreaChart = ({
  points,
  label,
}: {
  points: ChartPoint[]
  /** Spoken description, e.g. "Réservations reçues par mois". */
  label: string
}) => {
  const max = niceMax(Math.max(0, ...points.map((p) => p.value)))
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const x = (index: number) =>
    PAD.left +
    (points.length > 1 ? (index / (points.length - 1)) * innerW : innerW / 2)
  const y = (value: number) => PAD.top + innerH - (value / max) * innerH

  const coords = points.map((p, index) => [x(index), y(p.value)] as const)

  const curve = coords
    .map(([cx, cy], index) => {
      if (index === 0) return `M ${cx} ${cy}`
      const [px, py] = coords[index - 1]
      const [ppx, ppy] = coords[index - 2] ?? coords[index - 1]
      const [nx, ny] = coords[index + 1] ?? coords[index]
      const lo = Math.min(py, cy)
      const hi = Math.max(py, cy)
      const c1y = Math.min(hi, Math.max(lo, py + (cy - ppy) / 6))
      const c2y = Math.min(hi, Math.max(lo, cy - (ny - py) / 6))
      return `C ${px + (cx - ppx) / 6} ${c1y} ${cx - (nx - px) / 6} ${c2y} ${cx} ${cy}`
    })
    .join(' ')

  const baseline = PAD.top + innerH
  const area = coords.length
    ? `${curve} L ${coords[coords.length - 1][0]} ${baseline} L ${coords[0][0]} ${baseline} Z`
    : ''

  const ticks = [0, 1, 2, 3, 4].map((i) => Math.round((max / 4) * i))

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role='img'
      aria-label={label}
      className='h-auto w-full'
    >
      <defs>
        <linearGradient id='pro-area' x1='0' x2='0' y1='0' y2='1'>
          <stop offset='0%' stopColor='#2a0ac3' stopOpacity='0.22' />
          <stop offset='100%' stopColor='#2a0ac3' stopOpacity='0' />
        </linearGradient>
      </defs>

      {ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={y(tick)}
            y2={y(tick)}
            stroke='#e3e6f0'
            strokeWidth='1'
          />
          <text
            x={PAD.left - 8}
            y={y(tick) + 4}
            textAnchor='end'
            fontSize='11'
            fill='#8a8aa3'
          >
            {tick}
          </text>
        </g>
      ))}

      {area && <path d={area} fill='url(#pro-area)' />}
      {curve && (
        <path d={curve} fill='none' stroke='#2c1799' strokeWidth='2.5' />
      )}

      {coords.map(([cx, cy], index) => (
        <g key={points[index].label}>
          <circle
            cx={cx}
            cy={cy}
            r='4'
            fill='#fff'
            stroke='#2c1799'
            strokeWidth='2'
          />
          <text
            x={cx}
            y={H - 8}
            textAnchor='middle'
            fontSize='11'
            fill='#8a8aa3'
          >
            {points[index].label}
          </text>
        </g>
      ))}
    </svg>
  )
}

export default AreaChart
