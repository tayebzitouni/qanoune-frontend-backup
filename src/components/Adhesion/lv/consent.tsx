import Link from 'next/link'
import React from 'react'

import { cx } from '@/components/Lv/ui'

import { Checkbox, Label } from './ui'

/**
 * The standard Qanoune consent block — independent boxes wherever personal data
 * is collected (the design's components/qanoune/consent-cgu): the data policy, the
 * CGU, the CGV and the legal notice, plus the professional charter for a cabinet.
 */
export type ConsentState = {
  politique: boolean
  cgu: boolean
  cgv: boolean
  charte: boolean
  mentions: boolean
}

export const consentVide: ConsentState = {
  politique: false,
  cgu: false,
  cgv: false,
  charte: false,
  mentions: false,
}

/** Every required box ticked (the charter too, for a cabinet). */
export const consentValide = (c: ConsentState, pro = false): boolean =>
  c.politique && c.cgu && c.cgv && c.mentions && (!pro || c.charte)

const Case = ({
  id,
  checked,
  onChange,
  children,
}: {
  id: string
  checked: boolean
  onChange: (value: boolean) => void
  children: React.ReactNode
}) => (
  <div className='flex items-start gap-3'>
    <Checkbox
      id={id}
      checked={checked}
      onCheckedChange={onChange}
      className='mt-0.5'
    />
    <Label
      htmlFor={id}
      className='text-xs font-normal leading-relaxed text-muted-foreground'
    >
      {children}
    </Label>
  </div>
)

const Doc = ({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) => (
  <Link href={href}>
    <a
      className='underline underline-offset-4'
      target='_blank'
      rel='noopener noreferrer'
    >
      {children}
    </a>
  </Link>
)

export const ConsentCgu = ({
  value,
  onChange,
  id = 'consent',
  className,
  pro = false,
}: {
  value: ConsentState
  /** A state setter: each box is applied to the latest state, however fast they are ticked. */
  onChange: React.Dispatch<React.SetStateAction<ConsentState>>
  id?: string
  className?: string
  pro?: boolean
}) => {
  const set = (key: keyof ConsentState) => (checked: boolean) =>
    onChange((current) => ({ ...current, [key]: checked }))

  return (
    <div className={cx('space-y-3', className)}>
      <Case
        id={`${id}-politique`}
        checked={value.politique}
        onChange={set('politique')}
      >
        J&apos;accepte de transmettre mes données à Qanoune.com selon la
        politique de traitement des données.
      </Case>

      <Case id={`${id}-cgu`} checked={value.cgu} onChange={set('cgu')}>
        J&apos;accepte les{' '}
        <Doc href='/cgu'>conditions générales d&apos;utilisation</Doc>.
      </Case>

      <Case id={`${id}-cgv`} checked={value.cgv} onChange={set('cgv')}>
        J&apos;accepte les <Doc href='/cgv'>conditions générales de vente</Doc>.
      </Case>

      <Case
        id={`${id}-mentions`}
        checked={value.mentions}
        onChange={set('mentions')}
      >
        J&apos;ai pris connaissance des{' '}
        <Doc href='/mentions-legales'>mentions légales</Doc>.
      </Case>

      {pro && (
        <Case
          id={`${id}-charte`}
          checked={value.charte}
          onChange={set('charte')}
        >
          J&apos;adhère à la{' '}
          <Doc href='/charte-pro'>charte professionnelle</Doc> du réseau
          Qanoune.com.
        </Case>
      )}
    </div>
  )
}
