/*
 * An automatic cover for a guide: a branded illustration chosen from the subject.
 *
 * Nothing is fetched and nobody else's picture is used: the subject's words (title,
 * subtitle, categories, keywords) pick a theme, the theme draws its pictogram, and
 * the title is set over a Qanoune gradient. The result is an ordinary image file,
 * so it goes through the very same upload as a cover chosen by hand.
 */

export interface CoverSubject {
  title: string
  subtitle?: string
  categories?: string[]
  tags?: string[]
}

type Ctx = CanvasRenderingContext2D

const WIDTH = 1200
const HEIGHT = 630

const plain = (text: string): string =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const line = (c: Ctx, points: [number, number][], close = false) => {
  c.beginPath()
  points.forEach(([x, y], index) => (index ? c.lineTo(x, y) : c.moveTo(x, y)))
  if (close) c.closePath()
  c.stroke()
}

const circle = (
  c: Ctx,
  x: number,
  y: number,
  r: number,
  from = 0,
  to = 2 * Math.PI,
) => {
  c.beginPath()
  c.arc(x, y, r, from, to)
  c.stroke()
}

/** Each pictogram is drawn inside a square of half-side `s`, centred on 0,0. */
const ICONS: Record<string, (c: Ctx, s: number) => void> = {
  scales: (c, s) => {
    line(c, [
      [0, -s],
      [0, s * 0.8],
    ])
    line(c, [
      [-s * 0.5, s * 0.8],
      [s * 0.5, s * 0.8],
    ])
    line(c, [
      [-s * 0.8, -s * 0.6],
      [s * 0.8, -s * 0.6],
    ])
    ;[-1, 1].forEach((side) => {
      line(c, [
        [side * s * 0.8, -s * 0.6],
        [side * s * 0.5, -s * 0.05],
      ])
      line(c, [
        [side * s * 0.8, -s * 0.6],
        [side * s * 1.1, -s * 0.05],
      ])
      circle(c, side * s * 0.8, -s * 0.05, s * 0.3, 0, Math.PI)
    })
  },
  document: (c, s) => {
    line(
      c,
      [
        [-s * 0.7, -s],
        [s * 0.3, -s],
        [s * 0.7, -s * 0.55],
        [s * 0.7, s],
        [-s * 0.7, s],
      ],
      true,
    )
    line(c, [
      [s * 0.3, -s],
      [s * 0.3, -s * 0.55],
      [s * 0.7, -s * 0.55],
    ])
    ;[-0.2, 0.15, 0.5].forEach((y) =>
      line(c, [
        [-s * 0.4, s * y],
        [s * 0.4, s * y],
      ]),
    )
  },
  family: (c, s) => {
    ;[-0.55, 0.55].forEach((x) => {
      circle(c, s * x, -s * 0.55, s * 0.28)
      circle(c, s * x, s * 0.55, s * 0.55, Math.PI, 2 * Math.PI)
    })
    circle(c, 0, -s * 0.05, s * 0.2)
    circle(c, 0, s * 0.8, s * 0.4, Math.PI, 2 * Math.PI)
  },
  work: (c, s) => {
    line(
      c,
      [
        [-s, -s * 0.4],
        [s, -s * 0.4],
        [s, s * 0.9],
        [-s, s * 0.9],
      ],
      true,
    )
    line(c, [
      [-s * 0.35, -s * 0.4],
      [-s * 0.35, -s * 0.75],
      [s * 0.35, -s * 0.75],
      [s * 0.35, -s * 0.4],
    ])
    line(c, [
      [-s, s * 0.15],
      [s, s * 0.15],
    ])
  },
  house: (c, s) => {
    line(c, [
      [-s, -s * 0.1],
      [0, -s],
      [s, -s * 0.1],
    ])
    line(c, [
      [-s * 0.75, -s * 0.2],
      [-s * 0.75, s],
      [s * 0.75, s],
      [s * 0.75, -s * 0.2],
    ])
    line(c, [
      [-s * 0.2, s],
      [-s * 0.2, s * 0.35],
      [s * 0.2, s * 0.35],
      [s * 0.2, s],
    ])
  },
  key: (c, s) => {
    circle(c, -s * 0.5, 0, s * 0.4)
    line(c, [
      [-s * 0.1, 0],
      [s, 0],
    ])
    line(c, [
      [s * 0.6, 0],
      [s * 0.6, s * 0.35],
    ])
    line(c, [
      [s * 0.9, 0],
      [s * 0.9, s * 0.3],
    ])
  },
  tax: (c, s) => {
    circle(c, 0, 0, s)
    line(c, [
      [-s * 0.45, s * 0.45],
      [s * 0.45, -s * 0.45],
    ])
    circle(c, -s * 0.38, -s * 0.38, s * 0.18)
    circle(c, s * 0.38, s * 0.38, s * 0.18)
  },
  globe: (c, s) => {
    circle(c, 0, 0, s)
    c.beginPath()
    c.ellipse(0, 0, s * 0.45, s, 0, 0, 2 * Math.PI)
    c.stroke()
    line(c, [
      [-s, 0],
      [s, 0],
    ])
    line(c, [
      [-s * 0.87, -s * 0.5],
      [s * 0.87, -s * 0.5],
    ])
    line(c, [
      [-s * 0.87, s * 0.5],
      [s * 0.87, s * 0.5],
    ])
  },
  shield: (c, s) => {
    c.beginPath()
    c.moveTo(0, -s)
    c.lineTo(s * 0.8, -s * 0.6)
    c.lineTo(s * 0.8, 0)
    c.quadraticCurveTo(s * 0.8, s * 0.7, 0, s)
    c.quadraticCurveTo(-s * 0.8, s * 0.7, -s * 0.8, 0)
    c.lineTo(-s * 0.8, -s * 0.6)
    c.closePath()
    c.stroke()
    line(c, [
      [-s * 0.3, 0],
      [-s * 0.05, s * 0.3],
      [s * 0.4, -s * 0.25],
    ])
  },
}

interface Theme {
  icon: keyof typeof ICONS
  words: RegExp
}

// First match wins, so the more specific subjects come before the broad ones.
const THEMES: Theme[] = [
  {
    icon: 'family',
    words: /famil|mariage|divorc|enfant|garde|pension|filiation|parent|conjug/,
  },
  {
    icon: 'work',
    words: /travail|emploi|salari|licenci|employeur|prud|chomage|retraite/,
  },
  {
    icon: 'house',
    words:
      /immobili|bail|locat|logement|propriet|foncier|construction|copropri|voisin|terrain/,
  },
  { icon: 'key', words: /success|heritage|testament|donation|legs/ },
  {
    icon: 'tax',
    words:
      /fiscal|impot|taxe|tva|financ|banque|credit|paiement|factur|comptab|assurance/,
  },
  {
    icon: 'globe',
    words:
      /etranger|immigr|visa|nationalit|passeport|sejour|expatri|international|diaspora/,
  },
  {
    icon: 'shield',
    words:
      /numerique|donnee|internet|cyber|rgpd|vie privee|brevet|marque|logiciel|auteur|intellectuel/,
  },
  {
    icon: 'document',
    words:
      /contrat|societe|entreprise|commerc|startup|associ|statut|creation|affaires|clause/,
  },
  {
    icon: 'scales',
    words:
      /penal|crime|delit|police|victime|infraction|tribunal|proces|justice|litige|contentieux|recours|procedure/,
  },
]

const PALETTES: [string, string, string][] = [
  ['#1b1178', '#2a19e0', '#e0b64c'],
  ['#0f2f66', '#1b6fd1', '#f2c14e'],
  ['#34136b', '#7c3aed', '#f5c26b'],
  ['#0d4a47', '#128c7e', '#f4c95d'],
  ['#14213d', '#33447a', '#e0b64c'],
]

const hash = (text: string): number =>
  Array.from(text).reduce(
    (sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0,
    7,
  )

/** The pictogram that suits the subject: what the words point to, scales when they do not. */
export const themeFor = (subject: CoverSubject): keyof typeof ICONS => {
  const text = plain(
    [
      subject.title,
      subject.subtitle,
      ...(subject.categories ?? []),
      ...(subject.tags ?? []),
    ]
      .filter(Boolean)
      .join(' '),
  )
  return THEMES.find((theme) => theme.words.test(text))?.icon ?? 'scales'
}

const wrap = (
  c: Ctx,
  text: string,
  width: number,
  maxLines: number,
): string[] => {
  const lines: string[] = []
  let current = ''
  text.split(/\s+/).forEach((word) => {
    const next = current ? `${current} ${word}` : word
    if (c.measureText(next).width <= width || !current) current = next
    else {
      lines.push(current)
      current = word
    }
  })
  if (current) lines.push(current)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[\s.,;:!?-]+$/, '')}…`
  return kept
}

const loadImage = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })

/** Draw the cover and hand it back as a JPEG file, ready to be uploaded like any other. */
export const generateCover = async (
  subject: CoverSubject,
  variant = 0,
): Promise<File> => {
  const icon = themeFor(subject)
  const [from, to, accent] =
    PALETTES[(hash(subject.title) + variant) % PALETTES.length]
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const c = canvas.getContext('2d')
  if (!c) throw new Error('Ce navigateur ne peut pas dessiner l’image.')

  try {
    await Promise.all([
      document.fonts.load('700 62px Poppins'),
      document.fonts.load('600 24px Poppins'),
    ])
  } catch {
    // The system font is used instead.
  }
  const font = (weight: number, size: number) =>
    `${weight} ${size}px Poppins, system-ui, -apple-system, 'Segoe UI', sans-serif`

  const gradient = c.createLinearGradient(0, 0, WIDTH, HEIGHT)
  gradient.addColorStop(0, from)
  gradient.addColorStop(1, to)
  c.fillStyle = gradient
  c.fillRect(0, 0, WIDTH, HEIGHT)

  // Soft rings, so the field is not flat.
  c.fillStyle = 'rgba(255,255,255,0.06)'
  ;[
    [1040, 120, 280],
    [880, 560, 200],
    [120, 600, 160],
  ].forEach(([x, y, r]) => {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fill()
  })

  // The pictogram, in a translucent disc on the right.
  c.save()
  c.translate(930, 300)
  c.fillStyle = 'rgba(255,255,255,0.12)'
  c.beginPath()
  c.arc(0, 0, 190, 0, 2 * Math.PI)
  c.fill()
  c.strokeStyle = '#ffffff'
  c.lineWidth = 14
  c.lineCap = 'round'
  c.lineJoin = 'round'
  ICONS[icon](c, 95)
  c.restore()

  // Kicker, title, subtitle.
  const kicker = (subject.categories?.[0] ?? 'Guide juridique')
    .toUpperCase()
    .slice(0, 40)
  c.textBaseline = 'alphabetic'
  c.fillStyle = accent
  c.font = font(600, 24)
  c.fillText(kicker, 70, 150)
  c.fillRect(70, 168, 70, 5)

  c.fillStyle = '#ffffff'
  c.font = font(700, 62)
  const titleLines = wrap(c, subject.title.trim(), 640, 4)
  titleLines.forEach((text, index) => c.fillText(text, 70, 260 + index * 76))

  if (subject.subtitle?.trim()) {
    c.fillStyle = 'rgba(255,255,255,0.82)'
    c.font = font(400, 26)
    const lines = wrap(c, subject.subtitle.trim(), 640, 2)
    lines.forEach((text, index) =>
      c.fillText(text, 70, 260 + titleLines.length * 76 + 14 + index * 36),
    )
  }

  // The mark, bottom left.
  const logo = await loadImage('/img/logo_qa_white.svg')
  if (logo) c.drawImage(logo, 70, HEIGHT - 100, 110, 49)
  else {
    c.fillStyle = '#ffffff'
    c.font = font(700, 30)
    c.fillText('Qanoune.', 70, HEIGHT - 60)
  }

  const blob: Blob | null = await new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.88)
  })
  if (!blob) throw new Error('L’image n’a pas pu être créée.')
  return new File([blob], 'couverture-generee.jpg', { type: 'image/jpeg' })
}
