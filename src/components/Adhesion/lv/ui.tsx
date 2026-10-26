import Link from 'next/link'
import React from 'react'
import { LuCheck } from 'react-icons/lu'

import merge from './merge'

/*
 * The small controls of the Qanoune Connect design (its shadcn components), with
 * the design's own class strings, for the pages that render inside the style root
 * (components/Lv/LvRoot): the adhesion page and the payment page.
 */

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0'

const VARIANTS = {
  /** No colours of its own: the caller supplies every one. */
  none: '',
  default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
  outline:
    'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
} as const

const SIZES = {
  /** No size of its own. */
  none: '',
  default: 'h-9 px-4 py-2',
  sm: 'h-8 rounded-md px-3 text-xs',
  lg: 'h-10 rounded-md px-8',
  icon: 'h-9 w-9',
} as const

type Style = {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  className?: string
}

export const buttonClass = ({
  variant = 'default',
  size = 'default',
  className,
}: Style): string =>
  merge(BUTTON_BASE, VARIANTS[variant], SIZES[size], className)

export const Button = ({
  variant,
  size,
  className,
  type = 'button',
  ...rest
}: Style & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type={type}
    className={buttonClass({ variant, size, className })}
    {...rest}
  />
)

/** A link drawn as a button; the page's own paths go through the router. */
export const LinkButton = ({
  href,
  variant,
  size,
  className,
  children,
  ...rest
}: Style & {
  href: string
  children: React.ReactNode
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) => (
  <Link href={href}>
    <a className={buttonClass({ variant, size, className })} {...rest}>
      {children}
    </a>
  </Link>
)

export const Input = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<'input'>
>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={merge(
      'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
      className,
    )}
    {...props}
  />
))
Input.displayName = 'Input'

export const Label = ({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label
    className={merge('text-sm font-medium leading-none', className)}
    {...props}
  />
)

/** The select every form of the design uses. */
export const SELECT_CLASS =
  'h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60'

export const Checkbox = ({
  id,
  checked,
  onCheckedChange,
  className,
}: {
  id?: string
  checked: boolean
  onCheckedChange: (value: boolean) => void
  className?: string
}) => (
  <button
    type='button'
    role='checkbox'
    id={id}
    aria-checked={checked}
    data-state={checked ? 'checked' : 'unchecked'}
    onClick={() => onCheckedChange(!checked)}
    className={merge(
      'grid h-4 w-4 shrink-0 cursor-pointer place-content-center rounded-sm border border-primary shadow focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
      checked && 'bg-primary text-primary-foreground',
      className,
    )}
  >
    {checked && <LuCheck className='h-4 w-4' />}
  </button>
)
