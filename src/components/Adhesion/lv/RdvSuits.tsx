import React, { useMemo } from 'react'
import { LuCalendarDays, LuClock, LuVideo } from 'react-icons/lu'

import { FlatSkill } from '@/api/models/common'
import SkillPicker from '@/components/EspacePro/SkillPicker'
import { cx } from '@/components/Lv/ui'

import { Input, Label, SELECT_CLASS } from './ui'

/**
 * The meeting that opens a Suits request: a day and an hour with the Qanoune team,
 * and a few questions to prepare it (the design's components/qanoune/rdv-suits).
 *
 * The slots are the team's, served by the back end: a slot already taken is not
 * in the list, and the server checks the choice again when it is booked.
 */
export type RdvSuitsState = {
  /** The chosen day, as "YYYY-MM-DD" in the team's zone. */
  date: string
  /** The chosen slot, as an instant. */
  meetingAt: string
  annees: string
  /** Every competence chosen, by display name. */
  competences: string[]
  /** The ones put forward on the card (six on the Suits plan). */
  featured: string[]
  digitalise: '' | 'Oui' | 'Non'
  presence: string
  taille: string
}

export const rdvSuitsVide: RdvSuitsState = {
  date: '',
  meetingAt: '',
  annees: '',
  competences: [],
  featured: [],
  digitalise: '',
  presence: '',
  taille: '',
}

/** `needCompetences`: false where the cabinet already has its competences (its own space). */
export const rdvSuitsValide = (
  r: RdvSuitsState,
  needCompetences = true,
): boolean =>
  Boolean(
    r.meetingAt &&
      r.annees.trim() &&
      r.digitalise &&
      r.presence &&
      r.taille &&
      (!needCompetences || r.competences.length > 0),
  )

/** What the server stores, from what this step collected. */
export const rdvAnswers = (r: RdvSuitsState): Record<string, unknown> => ({
  yearsExperience: r.annees.trim(),
  cabinetSize: r.taille,
  // The featured ones first: the account puts the first six forward on its card.
  skills: [
    ...r.featured.filter((name) => r.competences.includes(name)),
    ...r.competences.filter((name) => !r.featured.includes(name)),
  ],
  digitalised: r.digitalise,
  onlinePresence: r.presence,
})

const ZONE = 'Africa/Algiers'

const dayKey = (iso: string): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso))

const dayLabel = (iso: string): string =>
  new Intl.DateTimeFormat('fr-FR', {
    timeZone: ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(iso))

const timeLabel = (iso: string): string =>
  new Intl.DateTimeFormat('fr-FR', {
    timeZone: ZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))

const PRESENCES = [
  'Site web et réseaux sociaux',
  'Site web uniquement',
  'Réseaux sociaux uniquement',
  'Aucune présence en ligne',
]
const TAILLES = [
  'Exercice individuel',
  '2 à 5 personnes',
  '6 à 20 personnes',
  'Plus de 20 personnes',
]

const chip = (actif: boolean): string =>
  `rounded-full border px-3 py-1.5 text-sm transition-colors ${
    actif
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-border bg-background text-primary-deep hover:border-primary/50'
  }`

const RdvSuits = ({
  profession,
  catalogue = [],
  slots,
  slotsState,
  value,
  onChange,
}: {
  profession: string
  /** The profession's competences, from the same catalogue as the cabinet space. */
  catalogue?: FlatSkill[]
  slots: string[]
  /** 'loading' while the team's slots are being read, 'failed' if they could not be. */
  slotsState: 'loading' | 'ready' | 'failed'
  value: RdvSuitsState
  onChange: (value: RdvSuitsState) => void
}) => {
  const days = useMemo(() => {
    const seen = new Map<string, string>()
    slots.forEach((slot) => {
      const key = dayKey(slot)
      if (!seen.has(key)) seen.set(key, slot)
    })
    return Array.from(seen.entries()).map(([key, first]) => ({
      key,
      label: dayLabel(first),
    }))
  }, [slots])
  const times = useMemo(
    () => slots.filter((slot) => dayKey(slot) === value.date),
    [slots, value.date],
  )

  const set = (patch: Partial<RdvSuitsState>) =>
    onChange({ ...value, ...patch })

  return (
    <div className='space-y-8'>
      <div className='text-center'>
        <span className='mx-auto grid size-14 place-items-center rounded-full bg-primary-soft text-primary'>
          <LuCalendarDays className='size-6' />
        </span>
        <p className='mt-4 font-semibold text-primary-deep'>
          Réservez votre rendez-vous d&apos;étude Suits
        </p>
        <p className='mx-auto mt-2 max-w-md text-sm text-muted-foreground'>
          Le plan Suits est sur mesure : un entretien en visio de 30 mn avec
          l&apos;équipe Qanoune permet d&apos;étudier votre demande. Le lien de
          visioconférence vous est communiqué avant le rendez-vous.
        </p>
      </div>

      <div>
        <Label className='flex items-center gap-2'>
          <LuCalendarDays className='size-4 text-primary' /> Choisissez une date
        </Label>
        {slotsState === 'loading' && (
          <p className='mt-3 text-sm text-muted-foreground'>
            Chargement des créneaux…
          </p>
        )}
        {slotsState === 'failed' && (
          <p className='mt-3 text-sm text-destructive' role='alert'>
            Les créneaux n’ont pas pu être chargés. Réessayez dans un instant.
          </p>
        )}
        {slotsState === 'ready' && days.length === 0 && (
          <p className='mt-3 text-sm text-muted-foreground'>
            Aucun créneau n’est disponible pour le moment. Revenez dans quelques
            jours ou écrivez-nous.
          </p>
        )}
        <div className='mt-3 flex flex-wrap gap-2'>
          {days.map((day) => (
            <button
              type='button'
              key={day.key}
              className={chip(value.date === day.key)}
              onClick={() => set({ date: day.key, meetingAt: '' })}
            >
              {day.label}
            </button>
          ))}
        </div>
        {value.date && (
          <>
            <Label className='mt-5 flex items-center gap-2'>
              <LuClock className='size-4 text-primary' /> Choisissez un créneau
            </Label>
            <div className='mt-3 flex flex-wrap gap-2'>
              {times.map((slot) => (
                <button
                  type='button'
                  key={slot}
                  className={chip(value.meetingAt === slot)}
                  onClick={() => set({ meetingAt: slot })}
                >
                  {timeLabel(slot)}
                </button>
              ))}
            </div>
            <p className='mt-3 flex items-center gap-2 text-xs text-muted-foreground'>
              <LuVideo className='size-3.5 text-primary' /> Visioconférence ·
              heures d’Alger
            </p>
          </>
        )}
      </div>

      <div className='grid gap-4 rounded-2xl border border-border bg-secondary/40 p-5 sm:grid-cols-2'>
        <p className='text-sm font-semibold text-primary-deep sm:col-span-2'>
          Quelques questions pour préparer l&apos;entretien (
          {profession.toLowerCase()})
        </p>
        <div>
          <Label htmlFor='rdv-annees'>Années d&apos;expérience</Label>
          <Input
            id='rdv-annees'
            className='mt-1.5'
            inputMode='numeric'
            maxLength={2}
            value={value.annees}
            onChange={(event) =>
              set({ annees: event.target.value.replace(/\D/g, '') })
            }
            placeholder='Ex. 8'
          />
        </div>
        <div>
          <Label htmlFor='rdv-taille'>Taille du cabinet</Label>
          <select
            id='rdv-taille'
            className={cx(SELECT_CLASS, 'mt-1.5')}
            value={value.taille}
            onChange={(event) => set({ taille: event.target.value })}
          >
            <option value=''>Sélectionner</option>
            {TAILLES.map((taille) => (
              <option key={taille}>{taille}</option>
            ))}
          </select>
        </div>
        {catalogue.length > 0 && (
          <div className='sm:col-span-2'>
            <Label>Vos compétences</Label>
            <p className='mt-1 text-xs text-muted-foreground'>
              Choisissez toutes celles qui vous concernent : elles apparaîtront
              sur votre fiche. Les six étoilées sont mises en avant sur votre
              carte de l’annuaire.
            </p>
            <div className='mt-3'>
              <SkillPicker
                catalogue={catalogue}
                selected={value.competences}
                featured={value.featured}
                limit={6}
                onChange={({ skills, featured }) =>
                  set({ competences: skills, featured })
                }
              />
            </div>
          </div>
        )}
        <div>
          <Label>Cabinet digitalisé ?</Label>
          <div className='mt-2 flex gap-2'>
            {(['Oui', 'Non'] as const).map((option) => (
              <button
                type='button'
                key={option}
                className={chip(value.digitalise === option)}
                onClick={() => set({ digitalise: option })}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label htmlFor='rdv-presence'>
            Communication et présence en ligne
          </Label>
          <select
            id='rdv-presence'
            className={cx(SELECT_CLASS, 'mt-1.5')}
            value={value.presence}
            onChange={(event) => set({ presence: event.target.value })}
          >
            <option value=''>Sélectionner</option>
            {PRESENCES.map((presence) => (
              <option key={presence}>{presence}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}

export default RdvSuits
