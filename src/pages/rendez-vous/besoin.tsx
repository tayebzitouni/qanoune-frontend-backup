import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuAlertTriangle, LuCheck, LuFile, LuFileUp, LuX } from 'react-icons/lu'

import BookingAPI, { BookingError } from '@/api/booking.api'
import { ScheduleInfo } from '@/api/models/booking'
import {
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_MB,
  rejectFiles,
  sizeLabel,
} from '@/components/Reservation/attachments'
import Stepper from '@/components/Reservation/Stepper'
import Layout from '@/Layouts/Layout'

/** Where this page is in its life, so each situation says the right thing. */
type State =
  | { kind: 'loading' }
  | { kind: 'invalid'; message: string }
  /** Another state of the booking: still unpaid, cancelled, expired… */
  | { kind: 'other'; info: ScheduleInfo }
  | { kind: 'ready'; info: ScheduleInfo }

/**
 * Step three of the E-Consultation: the need.
 *
 * The client lands here once the payment is confirmed — never before: the back
 * end refuses to accept a need for a booking that is not yet \`awaiting_slot\`,
 * so this page is only ever reachable by someone who has actually paid, or
 * whose included consultation needed no payment at all. The page is keyed on
 * the personal token in the link, the same one the e-mail carries, so closing
 * the tab loses nothing. Once the need is on file, the client moves on to
 * /rendez-vous/creneau to choose the time.
 */
const Page = () => {
  const router = useRouter()
  const token = router.query.annulation as string | undefined
  const justPaid = router.query.paye !== '0'
  // The format and the city were chosen before payment, on /reservation; they
  // travel here in the link so the note the juriste reads still opens with
  // them, exactly as it did when the whole form was filled in one step.
  const format =
    typeof router.query.format === 'string' ? router.query.format : ''
  const formatLabel =
    {
      visio: 'Visioconférence',
      tel: 'Appel téléphonique',
      ecrit: 'Consultation écrite',
    }[format] ?? ''
  const ville = typeof router.query.ville === 'string' ? router.query.ville : ''

  const [state, setState] = useState<State>({ kind: 'loading' })
  const [objet, setObjet] = useState('')
  const [besoin, setBesoin] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!router.isReady) return undefined
    if (!token) {
      setState({
        kind: 'invalid',
        message:
          'Ce lien ne contient pas de référence de réservation. Utilisez celui reçu par e-mail après votre paiement.',
      })
      return undefined
    }

    let cancelled = false
    BookingAPI.getScheduleInfo(token)
      .then((info) => {
        if (cancelled) return
        if (info.status === 'confirmed' || info.status === 'completed') {
          router.replace(
            `/rendez-vous/confirmation?annulation=${encodeURIComponent(token)}`,
          )
          return
        }
        if (info.status === 'awaiting_slot' && info.subject) {
          // The need is already on file (a second tab, a revisited e-mail,
          // someone who came back to this link after finishing it): there is
          // nothing left to ask here, so the slot picker is next.
          const forward = new URLSearchParams({ annulation: token, paye: '0' })
          router.replace(`/rendez-vous/creneau?${forward.toString()}`)
          return
        }
        if (info.status !== 'awaiting_slot') {
          // Most commonly `pending_payment`: the gateway has not confirmed yet.
          // The back end refuses a need submitted this early regardless, but
          // saying so here avoids a filled form that is then rejected.
          setState({ kind: 'other', info })
          return
        }
        setState({ kind: 'ready', info })
      })
      .catch((e) => {
        if (!cancelled) {
          setState({ kind: 'invalid', message: (e as BookingError).message })
        }
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, token])

  const onFiles = (chosen: FileList | null) => {
    if (!chosen) return
    const picked = Array.from(chosen)
    const refusal = rejectFiles([...files, ...picked])
    if (refusal) {
      setFileError(refusal)
      return
    }
    setFileError(null)
    setFiles((current) => [...current, ...picked])
  }

  const removeFile = (index: number) => {
    setFileError(null)
    setFiles((current) => current.filter((_, i) => i !== index))
  }

  const submit = async () => {
    const found: Record<string, string> = {}
    if (!objet.trim()) found.objet = 'Objet requis'
    if (!besoin.trim()) found.besoin = 'Décrivez votre besoin'
    setErrors(found)
    if (Object.keys(found).length || state.kind !== 'ready' || !token) return

    setSubmitting(true)
    setError(null)
    try {
      // The format is a preference the schema has no column for, so it is
      // stated at the top of the note the juriste reads — exactly as when this
      // was collected on the same page as the rest of the form.
      const clientNote = [
        formatLabel ? `Format souhaité : ${formatLabel}` : null,
        ville ? `Ville : ${ville}` : null,
        '',
        besoin.trim(),
      ]
        .filter((line) => line !== null)
        .join('\n')

      await BookingAPI.submitNeed({ token, subject: objet.trim(), clientNote })

      if (files.length) {
        try {
          await BookingAPI.uploadAttachments({
            appointmentId: state.info.appointmentId,
            token,
            files,
          })
        } catch (e) {
          // The need is saved either way, but keep the client here so the
          // attachment failure is visible and the same button can retry it.
          setError(
            `Votre besoin est enregistré, mais vos pièces jointes n’ont pas été envoyées : ${
              (e as BookingError).message
            }`,
          )
          setSubmitting(false)
          return
        }
      }

      const forward = new URLSearchParams({ annulation: token, paye: '0' })
      router.push(`/rendez-vous/creneau?${forward.toString()}`)
    } catch (e) {
      setError((e as BookingError).message)
      setSubmitting(false)
    }
  }

  return (
    <>
      <Head>
        <title>Décrivez votre besoin | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='resa_page'>
        <section className='resa_hero'>
          <div className='resa_hero_inner'>
            <h1>
              <span className='qa_highlight'>
                <span>Décrivez</span>
              </span>{' '}
              votre besoin
            </h1>
            <p className='resa_hero_lead'>
              Avant-dernière étape : expliquez votre situation à l’équipe
              Qanoune.
            </p>
          </div>
        </section>

        <div className='resa_funnel'>
          <div className='resa_card is_wizard'>
            <Stepper active={2} />

            {state.kind === 'loading' && (
              <p className='resa_hint'>
                <FaSpinner /> &nbsp; Chargement de votre réservation…
              </p>
            )}

            {state.kind === 'invalid' && (
              <div className='resa_step'>
                <p className='resa_alert'>
                  <LuAlertTriangle /> {state.message}
                </p>
                <div className='resa_actions'>
                  <Link href='/reservation'>
                    <a className='qa_btn is_primary'>
                      Reprendre la réservation
                    </a>
                  </Link>
                </div>
              </div>
            )}

            {state.kind === 'other' && (
              <div className='resa_step'>
                <p className='resa_alert'>
                  <LuAlertTriangle />
                  {state.info.status === 'pending_payment'
                    ? ' Le paiement de cette réservation n’est pas encore confirmé. Revenez sur cette page dans quelques minutes : vous pourrez alors décrire votre besoin.'
                    : ' Cette réservation ne peut plus être complétée (elle est annulée ou expirée). Si un montant a été débité, écrivez-nous à contact@qanoune.com.'}
                </p>
                <div className='resa_actions'>
                  <Link href='/reservation'>
                    <a className='qa_btn is_primary'>Nouvelle réservation</a>
                  </Link>
                </div>
              </div>
            )}

            {state.kind === 'ready' && (
              <div className='resa_step'>
                <div className='resa_paid'>
                  <span className='resa_paid_icon' aria-hidden='true'>
                    <LuCheck />
                  </span>
                  {justPaid ? (
                    <p>
                      <strong>Paiement reçu — merci.</strong> Votre
                      e-consultation est réglée. Décrivez maintenant votre
                      besoin.
                    </p>
                  ) : (
                    <p>
                      <strong>Demande enregistrée.</strong> Cette consultation
                      est incluse dans votre abonnement : décrivez votre besoin
                      pour pouvoir choisir un créneau.
                    </p>
                  )}
                </div>

                <h2>
                  {state.info.firstName
                    ? `${state.info.firstName}, quelle est votre situation ?`
                    : 'Quelle est votre situation ?'}
                </h2>
                <div className='resa_step_body'>
                  <div className='resa_field'>
                    <label className='resa_label' htmlFor='objet'>
                      Objet de la consultation
                    </label>
                    <input
                      id='objet'
                      className='resa_input'
                      value={objet}
                      onChange={(e) => setObjet(e.target.value)}
                      placeholder='Ex. : rupture de contrat de travail'
                    />
                    {errors.objet && (
                      <p className='resa_error'>{errors.objet}</p>
                    )}
                  </div>
                  <div className='resa_field'>
                    <label className='resa_label' htmlFor='detail'>
                      Votre besoin
                    </label>
                    <textarea
                      id='detail'
                      className='resa_textarea'
                      rows={6}
                      value={besoin}
                      onChange={(e) => setBesoin(e.target.value)}
                      placeholder='Expliquez votre situation en quelques lignes. Ces informations sont couvertes par le secret professionnel.'
                    />
                    {errors.besoin && (
                      <p className='resa_error'>{errors.besoin}</p>
                    )}
                  </div>

                  {files.length < MAX_ATTACHMENTS && (
                    <label className='resa_dropzone'>
                      <LuFileUp />{' '}
                      {files.length
                        ? 'Ajouter un autre document'
                        : `Joindre vos documents (PDF, JPG, PNG — ${MAX_ATTACHMENT_MB} Mo max, ${MAX_ATTACHMENTS} fichiers)`}
                      <input
                        type='file'
                        multiple
                        accept='application/pdf,image/jpeg,image/png'
                        onChange={(e) => {
                          onFiles(e.target.files)
                          // The same file can be chosen again after a removal.
                          // eslint-disable-next-line no-param-reassign
                          e.target.value = ''
                        }}
                      />
                    </label>
                  )}

                  {files.length > 0 && (
                    <ul className='resa_files' aria-label='Documents joints'>
                      {files.map((file, index) => (
                        <li key={`${file.name}-${file.size}-${index}`}>
                          <LuFile aria-hidden />
                          <span className='resa_file_name'>{file.name}</span>
                          <span className='resa_file_size'>
                            {sizeLabel(file.size)}
                          </span>
                          <button
                            type='button'
                            className='resa_file_remove'
                            aria-label={`Retirer ${file.name}`}
                            onClick={() => removeFile(index)}
                            disabled={submitting}
                          >
                            <LuX />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {fileError && <p className='resa_error'>{fileError}</p>}

                  {error && <p className='resa_error'>{error}</p>}
                </div>

                <hr className='resa_sep' />

                <div className='resa_actions'>
                  <Link
                    href={`/rendez-vous/annuler?token=${encodeURIComponent(
                      token ?? '',
                    )}`}
                  >
                    <a className='qa_btn is_ghost'>Annuler et être remboursé</a>
                  </Link>
                  <button
                    type='button'
                    className='qa_btn is_primary'
                    onClick={submit}
                    disabled={submitting}
                  >
                    {submitting ? 'Envoi…' : 'Continuer vers le créneau'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
