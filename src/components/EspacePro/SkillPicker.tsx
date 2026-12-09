import React, { useMemo, useState } from 'react'
import {
  LuCheck,
  LuChevronDown,
  LuPlus,
  LuSearch,
  LuStar,
  LuX,
} from 'react-icons/lu'

import { FlatSkill } from '@/api/models/common'
import { INPUT, cx } from '@/components/Lv/ui'

/*
 * Choosing a cabinet's competences.
 *
 * A professional picks as many competences as apply from the list of their
 * profession (the team's competence file), then puts forward the few that
 * should show on their annuaire card — three, or six on the Suits plan — by
 * starring them. The rest stay on their public page and in the cabinet space.
 *
 * The star is the card's own rule, so it is the one thing that is capped: a new
 * competence takes a star while there is room (the first ones are the card
 * anyway) and the person only has to move stars around when they want to.
 */

const fold = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

type Props = {
  /** The profession's competences, already narrowed to it. */
  catalogue: FlatSkill[]
  /** Every competence the cabinet has, by display name. */
  selected: string[]
  /** The ones put forward on the card, by display name. */
  featured: string[]
  /** How many the card may show for the cabinet's plan. */
  limit: number
  onChange: (next: { skills: string[]; featured: string[] }) => void
  /** When set, the list opens and closes from outside (e.g. on Enregistrer). */
  menuOpen?: boolean
  onMenuOpenChange?: (open: boolean) => void
}

const Chip = ({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) => (
  <button
    type='button'
    role='checkbox'
    aria-checked={active}
    onClick={onClick}
    className={cx(
      'flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors',
      active
        ? 'border-primary bg-primary text-primary-foreground'
        : 'border-border bg-background text-primary-deep hover:border-primary/60',
    )}
  >
    {active && <LuCheck className='size-3.5 shrink-0' aria-hidden='true' />}
    <span>{children}</span>
  </button>
)

const SkillPicker = ({
  catalogue,
  selected,
  featured,
  limit,
  onChange,
  menuOpen,
  onMenuOpenChange,
}: Props) => {
  const [query, setQuery] = useState('')
  const [custom, setCustom] = useState('')
  const [full, setFull] = useState(false)
  const [localOpen, setLocalOpen] = useState(false)
  const open = menuOpen ?? localOpen
  const setOpen = (next: boolean) => {
    if (menuOpen === undefined) setLocalOpen(next)
    onMenuOpenChange?.(next)
  }

  const groups = useMemo(() => {
    const found = new Map<string, FlatSkill[]>()
    catalogue.forEach((skill) => {
      const group = skill.group || 'Compétences'
      found.set(group, [...(found.get(group) ?? []), skill])
    })
    return Array.from(found.entries())
  }, [catalogue])

  const inCatalogue = new Set(catalogue.map((skill) => skill.displayName))
  const term = fold(query)

  const toggle = (name: string) => {
    setFull(false)
    if (selected.includes(name)) {
      onChange({
        skills: selected.filter((skill) => skill !== name),
        featured: featured.filter((skill) => skill !== name),
      })
      return
    }
    onChange({
      skills: [...selected, name],
      featured: featured.length < limit ? [...featured, name] : featured,
    })
  }

  const star = (name: string) => {
    if (featured.includes(name)) {
      setFull(false)
      onChange({
        skills: selected,
        featured: featured.filter((skill) => skill !== name),
      })
      return
    }
    if (featured.length >= limit) {
      setFull(true)
      return
    }
    setFull(false)
    onChange({ skills: selected, featured: [...featured, name] })
  }

  const addCustom = () => {
    const name = custom.trim()
    if (!name || selected.some((skill) => fold(skill) === fold(name))) return
    setCustom('')
    toggle(name)
  }

  return (
    <div className='flex flex-col gap-3'>
      {selected.length > 0 && (
        <div className='order-2 rounded-xl border border-border bg-primary-soft/60 p-3'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <p className='text-sm font-semibold text-primary-deep'>
              Mes compétences ({selected.length})
            </p>
            <p
              className={cx(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
                featured.length >= limit
                  ? 'bg-gold/20 text-gold-foreground'
                  : 'bg-background text-primary',
              )}
            >
              <LuStar className='size-3.5' aria-hidden='true' />
              Dans l’annuaire : {featured.length} / {limit}
            </p>
          </div>
          <p className='mt-1.5 text-xs text-muted-foreground'>
            Étoilez jusqu’à {limit} compétences à afficher dans l’annuaire.
          </p>
          {full && (
            <p
              role='alert'
              className='mt-2 text-xs font-medium text-destructive'
            >
              Votre carte est complète : retirez une étoile pour en mettre une
              autre.
            </p>
          )}

          {selected.length > 0 ? (
            <ul className='mt-3 flex flex-wrap gap-2'>
              {selected.map((name) => {
                const on = featured.includes(name)
                return (
                  <li
                    key={name}
                    className={cx(
                      'inline-flex max-w-full items-center gap-1 rounded-xl border py-1 pl-3 pr-1 text-xs font-medium',
                      on
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-primary-deep',
                    )}
                  >
                    <span className='min-w-0 break-words'>{name}</span>
                    <button
                      type='button'
                      onClick={() => star(name)}
                      aria-pressed={on}
                      aria-label={
                        on
                          ? `Retirer « ${name} » de l’annuaire`
                          : `Mettre « ${name} » dans l’annuaire`
                      }
                      title={
                        on
                          ? 'Affichée sur la carte de l’annuaire'
                          : 'Mettre sur la carte de l’annuaire'
                      }
                      className={cx(
                        'grid size-6 shrink-0 place-items-center rounded-full',
                        on
                          ? 'text-gold hover:bg-primary-foreground/15'
                          : 'text-muted-foreground hover:bg-primary-soft',
                      )}
                    >
                      <LuStar
                        className={cx('size-3.5', on && 'fill-current')}
                        aria-hidden='true'
                      />
                    </button>
                    <button
                      type='button'
                      onClick={() => toggle(name)}
                      aria-label={`Retirer « ${name} »`}
                      className={cx(
                        'grid size-6 shrink-0 place-items-center rounded-full',
                        on
                          ? 'hover:bg-primary-foreground/15'
                          : 'hover:bg-primary-soft',
                      )}
                    >
                      <LuX className='size-3.5' aria-hidden='true' />
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className='mt-3 text-xs text-muted-foreground'>
              Aucune compétence pour l’instant : choisissez-les dans la liste
              ci-dessous.
            </p>
          )}
        </div>
      )}

      {catalogue.length > 0 ? (
        <details
          className='order-1 rounded-xl border border-border bg-background'
          open={open}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              setOpen(false)
              event.currentTarget.querySelector('summary')?.focus()
            }
          }}
          onToggle={(event) => {
            const next = event.currentTarget.open
            setOpen(next)
            if (!next) setQuery('')
          }}
        >
          <summary className='flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-medium text-primary-deep'>
            <span>
              {selected.length
                ? `Modifier mes compétences (${selected.length})`
                : 'Choisir mes compétences'}
            </span>
            <LuChevronDown className='size-4 shrink-0' aria-hidden='true' />
          </summary>
          <div className='border-t border-border p-3'>
            <div className='relative mb-3'>
              <LuSearch
                className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground'
                aria-hidden='true'
              />
              <input
                className={INPUT}
                // INPUT sets its own horizontal padding, which would beat a class.
                style={{ paddingLeft: '2.25rem' }}
                type='search'
                placeholder='Rechercher une compétence…'
                aria-label='Rechercher une compétence'
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            <div className='max-h-64 space-y-3 overflow-y-auto overscroll-contain'>
              {groups.map(([group, skills]) => {
                const shown = skills.filter(
                  (skill) => !term || fold(skill.displayName).includes(term),
                )
                if (shown.length === 0) return null
                const picked = skills.filter((skill) =>
                  selected.includes(skill.displayName),
                ).length
                return (
                  <section key={group} aria-label={group}>
                    <h4 className='flex items-center justify-between gap-2 px-1 py-2 text-xs font-semibold text-muted-foreground'>
                      <span>{group}</span>
                      <span className='text-xs font-medium text-muted-foreground'>
                        {picked > 0
                          ? `${picked} choisie${picked > 1 ? 's' : ''} · `
                          : ''}
                        {skills.length}
                      </span>
                    </h4>
                    <div className='space-y-1'>
                      {shown.map((skill) => (
                        <Chip
                          key={skill.slug ?? skill.displayName}
                          active={selected.includes(skill.displayName)}
                          onClick={() => toggle(skill.displayName)}
                        >
                          {skill.displayName}
                        </Chip>
                      ))}
                    </div>
                  </section>
                )
              })}
              {term &&
                !catalogue.some((skill) =>
                  fold(skill.displayName).includes(term),
                ) && (
                  <p
                    role='status'
                    className='py-3 text-sm text-muted-foreground'
                  >
                    Aucune compétence trouvée.
                  </p>
                )}
            </div>
          </div>
        </details>
      ) : (
        <p className='text-xs text-muted-foreground'>
          Aucune liste de compétences n’est encore proposée pour votre
          profession : ajoutez les vôtres ci-dessous.
        </p>
      )}

      {/* A competence the list does not hold — only when there is no list. */}
      {catalogue.length === 0 && (
        <div className='flex gap-2'>
          <input
            className={INPUT}
            placeholder='Une compétence'
            aria-label='Ajouter une compétence'
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addCustom()
              }
            }}
          />
          <button
            type='button'
            onClick={addCustom}
            className='inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground'
          >
            <LuPlus className='size-4' /> Ajouter
          </button>
        </div>
      )}

      {/* Competences the cabinet has but the list does not know (older ones). */}
      {selected.some((name) => !inCatalogue.has(name)) &&
        catalogue.length > 0 && (
          <p className='text-xs text-muted-foreground'>
            Les compétences hors liste (anciennes) restent sur votre profil ;
            retirez-les avec la croix si vous ne les souhaitez plus.
          </p>
        )}
    </div>
  )
}

export default SkillPicker
