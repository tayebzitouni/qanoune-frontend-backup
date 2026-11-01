import React, { useEffect, useState } from 'react'

import SuitsAPI, { SuitsApplication, SuitsError } from '@/api/suits.api'
import RdvSuits, {
  rdvAnswers,
  rdvSuitsValide,
  rdvSuitsVide,
  RdvSuitsState,
} from '@/components/Adhesion/lv/RdvSuits'
import { meetingText } from '@/components/Admin/suitsView'
import Modal from '@/components/EspacePro/Modal'
import { Button, Notice, Skeletons } from '@/components/Lv/ui'

/**
 * The meeting with the team that opens a Suits request, booked from the cabinet's
 * own space. A request already past the booking is only reported, never redone.
 */
const SuitsBookingDialog = ({
  profession,
  onClose,
  onBooked,
}: {
  profession: string
  onClose: () => void
  onBooked: (application: SuitsApplication) => void
}) => {
  const [existing, setExisting] = useState<SuitsApplication | null | undefined>(
    undefined,
  )
  const [slots, setSlots] = useState<string[]>([])
  const [slotsState, setSlotsState] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  )
  const [value, setValue] = useState<RdvSuitsState>(rdvSuitsVide)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<SuitsApplication | null>(null)

  useEffect(() => {
    SuitsAPI.mine()
      .then(setExisting)
      .catch(() => setExisting(null))
    SuitsAPI.slots()
      .then((list) => {
        setSlots(list)
        setSlotsState('ready')
      })
      .catch(() => setSlotsState('failed'))
  }, [])

  const book = async () => {
    setSaving(true)
    setError('')
    try {
      const application = await SuitsAPI.book({
        meetingAt: value.meetingAt,
        answers: rdvAnswers(value),
      })
      setDone(application)
      onBooked(application)
    } catch (caught) {
      setError(
        caught instanceof SuitsError
          ? caught.message
          : 'Le rendez-vous n’a pas pu être réservé.',
      )
      SuitsAPI.slots()
        .then(setSlots)
        .catch(() => undefined)
    }
    setSaving(false)
  }

  // Still waiting for the team's decision: no other request until it is made.
  const pending =
    existing?.status === 'requested' || existing?.status === 'meeting_done'
  // Decided and followed through (accepted, payment, paid): nothing to redo.
  // A refused request is finished: a new one may be made.
  const past =
    existing &&
    existing.status !== 'requested' &&
    existing.status !== 'refused' &&
    !pending
  const booking =
    existing !== undefined &&
    !done &&
    !past &&
    existing?.status !== 'meeting_done'

  return (
    <Modal
      wide
      title='Plan Suits'
      subtitle='Réservez votre rendez-vous d’étude'
      onClose={onClose}
      footer={
        done ? (
          <Button onClick={onClose}>Fermer</Button>
        ) : booking ? (
          <>
            <Button variant='ghost' onClick={onClose}>
              Annuler
            </Button>
            <Button
              disabled={saving || !rdvSuitsValide(value, false)}
              onClick={book}
            >
              {saving ? 'Réservation…' : 'Confirmer le rendez-vous'}
            </Button>
          </>
        ) : undefined
      }
    >
      {existing === undefined && <Skeletons count={3} />}

      {done && (
        <Notice tone='success'>
          Nous avons bien reçu votre demande Suits : votre rendez-vous est
          réservé ({meetingText(done.meetingAt)}). Nous vous contacterons très
          bientôt. Un e-mail de confirmation vous a été envoyé.
          {done.meetingLink ? (
            <a
              className='mt-3 block underline'
              href={done.meetingLink}
              target='_blank'
              rel='noopener noreferrer'
            >
              Rejoindre la visioconférence
            </a>
          ) : (
            <p className='mt-2'>
              Le lien de visioconférence n’est pas encore disponible. L’équipe
              vous le communiquera.
            </p>
          )}
        </Notice>
      )}

      {existing !== undefined && !done && pending && (
        <Notice tone='warn'>
          Vous avez déjà une demande Suits en cours
          {existing?.meetingAt
            ? ` (rendez-vous : ${meetingText(existing.meetingAt)})`
            : ''}
          . Vous ne pourrez pas en faire une autre tant que l’équipe ne l’aura
          pas acceptée ou refusée.
          {existing?.status === 'requested'
            ? ' Vous pouvez en revanche déplacer votre rendez-vous ci-dessous.'
            : ' Votre rendez-vous a eu lieu : nous vous répondrons très bientôt.'}
        </Notice>
      )}

      {existing !== undefined && !done && past && (
        <Notice tone='info'>
          Votre demande Suits est déjà à l’étude. Suivez son avancement dans vos
          plans d’adhésion.
        </Notice>
      )}

      {booking && (
        <>
          {existing && existing.status === 'requested' && (
            <Notice tone='info'>
              Votre rendez-vous actuel : {meetingText(existing.meetingAt)}. Vous
              pouvez le déplacer ci-dessous.
            </Notice>
          )}
          <RdvSuits
            profession={profession}
            slots={slots}
            slotsState={slotsState}
            value={value}
            onChange={setValue}
          />
          {error && <Notice tone='error'>{error}</Notice>}
        </>
      )}
    </Modal>
  )
}

export default SuitsBookingDialog
