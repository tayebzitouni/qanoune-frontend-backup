import React, { useEffect, useMemo, useState } from 'react'

import { AdminAPI } from '@/api/admin.api'
import BookingAPI from '@/api/booking.api'
import { useConfirm } from '@/components/Admin/ConfirmDialog'
import Modal from '@/components/EspacePro/Modal'
import { Button, EmptyState, Notice, Skeletons } from '@/components/Lv/ui'

import { dayKeyOf, dayLabel, timeOf } from './meetingsView'

interface Props {
  kind: 'econsultation' | 'suits'
  id: string
  /** E-Consultation: what the slots are offered for. */
  consultationTypeId?: string | null
  /** E-Consultation with a cabinet's own diary; omitted for the platform's team. */
  professionalId?: string | null
  /** The meeting's current time (ISO), shown and left out of the choices. */
  current: string | null
  who: string
  onClose: () => void
  onDone: (message: string) => void
}

const HORIZON_DAYS = 45

/**
 * Pick a new time for a meeting, from the slots the booking engine itself offers
 * (so a team member is free, nothing overlaps). Nothing changes until the team
 * confirms; the client is told by e-mail and gets a new video link.
 */
const ReschedulePanel = ({
  kind,
  id,
  consultationTypeId,
  professionalId,
  current,
  who,
  onClose,
  onDone,
}: Props) => {
  const [slots, setSlots] = useState<string[] | null>(null)
  const [error, setError] = useState('')
  const [day, setDay] = useState('')
  const { ask, dialog } = useConfirm()

  useEffect(() => {
    let alive = true
    const load = async (): Promise<string[]> => {
      if (kind === 'suits') {
        const res = await fetch('/api/booking/suits/slots', {
          credentials: 'same-origin',
        })
        if (!res.ok) throw new Error('Les créneaux n’ont pas pu être chargés.')
        return (await res.json()) as string[]
      }
      if (!consultationTypeId) {
        throw new Error('Le type de consultation est inconnu.')
      }
      const from = new Date(Date.now() + 60 * 60 * 1000)
      const to = new Date(from.getTime() + HORIZON_DAYS * 86_400_000)
      const list = await BookingAPI.getAvailability({
        consultationTypeId,
        professionalId: professionalId ?? undefined,
        from,
        to,
      })
      return list.map((slot) => slot.start)
    }
    load()
      .then((list) => alive && setSlots(list))
      .catch((e) => alive && setError((e as Error).message))
    return () => {
      alive = false
    }
  }, [kind, consultationTypeId, professionalId])

  const byDay = useMemo(() => {
    const groups = new Map<string, string[]>()
    ;(slots ?? [])
      .filter((slot) => !current || Date.parse(slot) !== Date.parse(current))
      .sort()
      .forEach((slot) => {
        const key = dayKeyOf(Date.parse(slot))
        groups.set(key, [...(groups.get(key) ?? []), slot])
      })
    return groups
  }, [slots, current])

  const days = Array.from(byDay.keys())
  const selected = day && byDay.has(day) ? day : days[0] ?? ''

  const choose = (slot: string) =>
    ask({
      title: 'Changer le créneau ?',
      message: (
        <>
          Le rendez-vous de {who} passera à{' '}
          <strong>
            {dayLabel(dayKeyOf(Date.parse(slot)), true)} à {timeOf(slot)}
          </strong>{' '}
          (heure d’Alger). L’ancien lien de visioconférence est supprimé, un
          nouveau est créé, et le client est prévenu par e-mail.
        </>
      ),
      confirmLabel: 'Oui, déplacer le rendez-vous',
      run: async () => {
        if (kind === 'suits') {
          await AdminAPI.post(`suits-applications/${id}/meeting`, {
            meetingAt: slot,
          })
        } else {
          await AdminAPI.put(`appointments/admin/${id}/reschedule`, {
            startAt: slot,
          })
        }
        onDone('Le créneau a été changé et le client a été prévenu.')
      },
    })

  return (
    <Modal
      wide
      title='Changer le créneau'
      subtitle={
        current
          ? `Actuellement : ${dayLabel(dayKeyOf(Date.parse(current)), true)} à ${timeOf(current)} (heure d’Alger)`
          : undefined
      }
      onClose={onClose}
    >
      {error && <Notice tone='error'>{error}</Notice>}
      {!slots && !error && <Skeletons count={3} />}
      {slots && !days.length && (
        <EmptyState title='Aucun autre créneau libre'>
          Aucun créneau n’est proposé dans les {HORIZON_DAYS} prochains jours.
          Vérifiez les horaires de l’équipe.
        </EmptyState>
      )}
      {days.length > 0 && (
        <div className='space-y-4'>
          <div
            className='flex gap-2 overflow-x-auto pb-1'
            role='tablist'
            aria-label='Jours disponibles'
          >
            {days.map((key) => (
              <button
                key={key}
                type='button'
                role='tab'
                aria-selected={key === selected}
                onClick={() => setDay(key)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-center text-xs capitalize ${
                  key === selected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card hover:bg-muted/50'
                }`}
              >
                {dayLabel(key)}
                <span className='block text-[10px] opacity-80'>
                  {byDay.get(key)?.length} créneaux
                </span>
              </button>
            ))}
          </div>
          <div className='flex flex-wrap gap-2'>
            {(byDay.get(selected) ?? []).map((slot) => (
              <Button
                key={slot}
                size='sm'
                variant='outline'
                onClick={() => choose(slot)}
              >
                {timeOf(slot)}
              </Button>
            ))}
          </div>
        </div>
      )}
      {dialog}
    </Modal>
  )
}

export default ReschedulePanel
