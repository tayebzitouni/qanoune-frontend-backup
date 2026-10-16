import Link from 'next/link'
import React from 'react'
import { LuArrowLeft } from 'react-icons/lu'

/*
 * The building blocks of the admin, cabinet and client spaces. Class strings
 * are the prototype's own (Tailwind v4, the shadcn-style tokens in
 * tools/lovable-css/input.css); what changes is that they are written once here
 * instead of on every page.
 */

export const cx = (...parts: (string | false | null | undefined)[]): string =>
  parts.filter(Boolean).join(' ')

/* ---------------------------------- buttons --------------------------------- */

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0'

const BUTTON_VARIANTS = {
  primary: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
  outline:
    'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
  gold: 'shadow bg-gold text-gold-foreground hover:bg-gold/90',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
  danger:
    'border border-destructive/30 bg-background text-destructive shadow-sm hover:bg-destructive/10',
  hero: 'border shadow-sm hover:text-accent-foreground border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10',
} as const

const BUTTON_SIZES = {
  md: 'h-9 px-4 py-2 rounded-full',
  sm: 'h-8 px-3 text-xs rounded-full',
} as const

type ButtonStyle = {
  variant?: keyof typeof BUTTON_VARIANTS
  size?: keyof typeof BUTTON_SIZES
  className?: string
}

const buttonClass = ({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonStyle): string =>
  cx(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className)

export const Button = ({
  variant,
  size,
  className,
  type = 'button',
  ...rest
}: ButtonStyle & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type={type}
    className={buttonClass({ variant, size, className })}
    {...rest}
  />
)

/** A link that looks like a button; internal paths go through the router. */
export const ButtonLink = ({
  href,
  variant,
  size,
  className,
  children,
  external,
}: ButtonStyle & {
  href: string
  children: React.ReactNode
  external?: boolean
}) => {
  const cls = buttonClass({ variant, size, className })
  if (external || /^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a className={cls} href={href} target='_blank' rel='noreferrer'>
        {children}
      </a>
    )
  }
  return (
    <Link href={href}>
      <a className={cls}>{children}</a>
    </Link>
  )
}

/* ------------------------------- page structure ------------------------------ */

export const Hero = ({
  title,
  subtitle,
  actions,
}: {
  title: React.ReactNode
  subtitle?: React.ReactNode
  actions?: React.ReactNode
}) => (
  <section className='bg-hero-gradient mb-6 rounded-2xl p-6 text-primary-foreground shadow-card md:p-8'>
    <div className='grid gap-4 sm:flex sm:items-end sm:justify-between'>
      <div className='min-w-0'>
        <h1 className='text-2xl font-semibold md:text-3xl'>{title}</h1>
        {subtitle && (
          <p className='mt-1 max-w-2xl text-sm text-primary-foreground/85'>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className='flex flex-wrap gap-2'>{actions}</div>}
    </div>
  </section>
)

export const BackLink = ({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) => (
  <Link href={href}>
    <a className='mb-3 inline-flex items-center gap-1 text-sm text-primary hover:underline'>
      <LuArrowLeft className='size-4' />
      {children}
    </a>
  </Link>
)

export const Card = ({
  title,
  action,
  className,
  children,
}: {
  title?: React.ReactNode
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}) => (
  <section
    className={cx(
      'rounded-2xl border border-border bg-card p-5 shadow-card',
      className,
    )}
  >
    {(title || action) && (
      <div className='mb-4 flex items-center justify-between gap-3'>
        {title && (
          <h2 className='text-base font-semibold text-primary-deep'>{title}</h2>
        )}
        {action}
      </div>
    )}
    {children}
  </section>
)

export const CardLink = ({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) => (
  <Link href={href}>
    <a className='text-sm font-medium text-primary hover:underline'>
      {children}
    </a>
  </Link>
)

export const StatCard = ({
  icon,
  value,
  label,
  hint,
}: {
  icon: React.ReactNode
  value: React.ReactNode
  label: string
  hint?: React.ReactNode
}) => (
  <div className='rounded-2xl border border-border bg-card p-5 shadow-card'>
    <span className='grid size-9 place-items-center rounded-lg bg-gold/15 [&_svg]:size-4 [&_svg]:text-gold-foreground'>
      {icon}
    </span>
    <p className='mt-3 text-2xl font-semibold text-primary-deep'>{value}</p>
    <p className='text-sm text-muted-foreground'>{label}</p>
    {hint && <p className='mt-1 text-xs font-medium text-primary'>{hint}</p>}
  </div>
)

/* ---------------------------------- people ---------------------------------- */

export const initialsOf = (name: string): string =>
  name
    .replace(/^(Me|Maître|M\.|Mme|Dr)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || '·'

export const Avatar = ({
  name,
  size = 'md',
}: {
  name: string
  size?: 'md' | 'lg'
}) => (
  <span
    className={cx(
      'grid shrink-0 place-items-center rounded-full bg-primary-soft font-semibold text-primary-deep ring-2 ring-gold/40',
      size === 'lg' ? 'size-14 text-base' : 'size-9 text-xs',
    )}
  >
    {initialsOf(name)}
  </span>
)

/* ---------------------------------- badges ---------------------------------- */

export type Tone = 'success' | 'warn' | 'danger' | 'muted' | 'info'

const TONES: Record<Tone, string> = {
  success: 'bg-success/12 text-success',
  warn: 'bg-gold/20 text-gold-foreground',
  danger: 'bg-destructive/10 text-destructive',
  muted: 'bg-muted text-muted-foreground',
  info: 'bg-primary/10 text-primary-deep',
}

export const Badge = ({
  tone = 'muted',
  children,
}: {
  tone?: Tone
  children: React.ReactNode
}) => (
  <span
    className={cx(
      'inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
      TONES[tone],
    )}
  >
    {children}
  </span>
)

/* --------------------------------- feedback --------------------------------- */

export const Skeletons = ({ count = 4 }: { count?: number }) => (
  <div className='space-y-3' aria-label='Chargement'>
    {Array.from({ length: count }, (_, index) => (
      <div
        // eslint-disable-next-line react/no-array-index-key
        key={index}
        className='animate-pulse bg-primary/10 h-12 w-full rounded-xl'
      />
    ))}
  </div>
)

export const Notice = ({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'error' | 'success' | 'warn'
  children: React.ReactNode
}) => (
  <p
    role={tone === 'error' ? 'alert' : 'status'}
    className={cx(
      'mb-4 rounded-xl border px-4 py-3 text-sm',
      tone === 'error' &&
        'border-destructive/30 bg-destructive/10 text-destructive',
      tone === 'success' && 'border-success/30 bg-success/10 text-success',
      tone === 'warn' && 'border-gold/40 bg-gold/15 text-gold-foreground',
      tone === 'info' && 'border-border bg-primary-soft text-primary-deep',
    )}
  >
    {children}
  </p>
)

export const EmptyState = ({
  icon,
  title,
  children,
}: {
  icon?: React.ReactNode
  title: string
  children?: React.ReactNode
}) => (
  <div className='rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center'>
    {icon && (
      <span className='mx-auto mb-3 grid size-11 place-items-center rounded-full bg-primary-soft text-primary [&_svg]:size-5'>
        {icon}
      </span>
    )}
    <p className='font-medium text-primary-deep'>{title}</p>
    {children && (
      <p className='mx-auto mt-1 max-w-md text-sm text-muted-foreground'>
        {children}
      </p>
    )}
  </div>
)

/* ----------------------------------- tables ---------------------------------- */

export const TableWrap = ({ children }: { children: React.ReactNode }) => (
  <div className='overflow-x-auto rounded-2xl border border-border bg-card shadow-card'>
    <table className='w-full min-w-[640px] text-left text-sm'>{children}</table>
  </div>
)

export const THead = ({ columns }: { columns: string[] }) => (
  <thead className='bg-primary-soft text-xs uppercase tracking-wide text-primary-deep'>
    <tr>
      {columns.map((column) => (
        <th key={column} className='px-4 py-3 font-semibold'>
          {column}
        </th>
      ))}
    </tr>
  </thead>
)

export const TBody = ({ children }: { children: React.ReactNode }) => (
  <tbody className='divide-y divide-border'>{children}</tbody>
)

export const Td = ({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) => <td className={cx('px-4 py-3', className)}>{children}</td>

/* ----------------------------------- forms ----------------------------------- */

export const INPUT =
  'h-10 w-full rounded-md border border-transparent bg-form-field px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring'

export const FilterBar = ({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) => (
  <div
    className={cx(
      'qanoune-form mb-4 grid gap-3 border border-border p-4',
      className,
    )}
  >
    {children}
  </div>
)

export const Switch = ({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
}) => (
  <button
    type='button'
    role='switch'
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    data-state={checked ? 'checked' : 'unchecked'}
    onClick={() => onChange(!checked)}
    className='peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input'
  >
    <span
      data-state={checked ? 'checked' : 'unchecked'}
      className='pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0'
    />
  </button>
)

export const Progress = ({
  value,
  label,
  className,
}: {
  value: number
  label: string
  className?: string
}) => (
  <div
    role='progressbar'
    aria-label={label}
    aria-valuenow={Math.round(value)}
    aria-valuemin={0}
    aria-valuemax={100}
    className={cx(
      'relative h-2 w-full overflow-hidden rounded-full bg-primary/20',
      className,
    )}
  >
    <div
      className='h-full w-full flex-1 bg-primary transition-all'
      style={{
        transform: `translateX(-${100 - Math.min(Math.max(value, 0), 100)}%)`,
      }}
    />
  </div>
)
