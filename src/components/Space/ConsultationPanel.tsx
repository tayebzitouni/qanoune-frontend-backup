import React, { useCallback, useEffect, useState } from 'react'
import {
  LuCheckCircle,
  LuFileText,
  LuLock,
  LuMail,
  LuPhone,
  LuReceipt,
  LuShare2,
  LuVideo,
} from 'react-icons/lu'

import BookingAPI, { BookingError } from '@/api/booking.api'
import SpaceAPI, { ConsultationView } from '@/api/space.api'
import { statusTone } from '@/components/Admin/labels'
import {
  Badge,
  Button,
  ButtonLink,
  Fact,
  Notice,
  SidePanel,
  Skeletons,
} from '@/components/Lv/ui'

import { money, statusLabel } from './format'

/*
 * One consultation, opened from the cabinet's agenda, the client's list or the
 * team's table. All three read the same record, so what the cabinet writes in
 * the shared summary is exactly what the client then reads, and the payment,
 * refund and meeting link are the same figures on every side. What differs is
 * decided by the back end (`viewer`, `can`): the client never receives the
 * cabinet's private notes, the cabinet gets the client's contact details.
 */

const inZone = (iso: string, timezone: string): string => {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }
  try {
    const when = new Date(iso).toLocaleString('fr-FR', {
      ...options,
      timeZone: timezone,
    })
    return timezone === 'Africa/Algiers' ? `${when} (heure d’Alger)` : when
  } catch {
    return new Date(iso).toLocaleString('fr-FR', options)
  }
}

const size = (bytes: number): string =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
    : `${Math.max(Math.round(bytes / 1024), 1)} Ko`

const Block = ({
  title,
  icon,
  children,
}: {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
}) => (
  <section className='rounded-2xl border border-border bg-card p-4 shadow-card'>
    <h3 className='mb-3 flex items-center gap-2 text-sm font-semibold text-primary-deep [&_svg]:size-4 [&_svg]:text-primary'>
      {icon}
      {title}
    </h3>
    {children}
  </section>
)

type Props = {
  appointmentId: string
  onClose: () => void
  /** Called after something changed, so the list behind refreshes. */
  onChanged?: () => void
}

const ConsultationPanel = ({ appointmentId, onClose, onChanged }: Props) => {
  const [view, setView] = useState<ConsultationView | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [summary, setSummary] = useState('')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState('')

  const adopt = useCallback((next: ConsultationView) => {
    setView(next)
    setSummary(next.summary ?? '')
    setNotes(next.professionalNotes ?? '')
  }, [])

  useEffect(() => {
    let current = true
    setView(null)
    setError('')
    SpaceAPI.consultation(appointmentId)
      .then((next) => current && adopt(next))
      .catch(
        (cause) =>
          current &&
          setError(
            cause instanceof Error
              ? cause.message
              : 'Cette consultation n’a pas pu être chargée.',
          ),
      )
    return () => {
      current = false
    }
  }, [appointmentId, adopt])

  const run = async (
    label: string,
    action: () => Promise<
      ConsultationView | { view: ConsultationView; message: string }
    >,
    done: string,
  ) => {
    setBusy(label)
    setError('')
    setNotice('')
    try {
      const result = await action()
      if ('view' in result) {
        adopt(result.view)
        setNotice(result.message)
      } else {
        adopt(result)
        setNotice(done)
      }
      onChanged?.()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'L’action n’a pas abouti.',
      )
    }
    setBusy('')
  }

  const cancel = () => {
    if (
      !view ||
      !window.confirm(
        'Annuler ce rendez-vous ? ' +
          (view.refund?.state === 'eligible'
            ? 'Vous serez remboursé.'
            : 'Selon le délai, un remboursement peut ne pas être dû.'),
      )
    ) {
      return
    }
    run(
      'cancel',
      async () => {
        let result
        try {
          result = await BookingAPI.cancel(view.id)
        } catch (cause) {
          throw cause instanceof BookingError || cause instanceof Error
            ? cause
            : new Error('L’annulation n’a pas abouti')
        }
        return {
          view: await SpaceAPI.consultation(view.id),
          message: result.refundDue
            ? 'Rendez-vous annulé. Un remboursement va être traité par l’équipe Qanoune.'
            : 'Rendez-vous annulé.',
        }
      },
      'Rendez-vous annulé.',
    )
  }

  const own = view?.viewer === 'professional' || view?.viewer === 'admin'
  const title = view ? view.consultation.name : 'Consultation'
  const subtitle = view
    ? view.startAt
      ? inZone(view.startAt, view.timezone)
      : 'Créneau à choisir'
    : undefined

  return (
    <SidePanel title={title} subtitle={subtitle} onClose={onClose}>
      {/* Pinned to the top of the panel so a save made far down is confirmed in view. */}
      {(error || notice) && (
        <div className='sticky -top-5 z-10 -mx-1 px-1'>
          {error ? (
            <Notice tone='error'>{error}</Notice>
          ) : (
            <Notice tone='success'>{notice}</Notice>
          )}
        </div>
      )}
      {!view && !error && <Skeletons count={5} />}

      {view && (
        <>
          <div className='flex flex-wrap items-center gap-2'>
            <Badge tone={statusTone(view.status)}>
              {statusLabel(view.status)}
            </Badge>
            {view.consultation.durationMinutes && (
              <Badge tone='info'>{view.consultation.durationMinutes} min</Badge>
            )}
            <Badge tone='muted'>
              {view.price.amount
                ? money(view.price.amount, view.price.currency)
                : 'Incluse dans l’abonnement'}
            </Badge>
          </div>

          <Block title='Participants'>
            <dl className='grid gap-4 sm:grid-cols-2'>
              <div className='space-y-1'>
                <Fact label='Cabinet'>
                  <span className='font-medium'>{view.professional.name}</span>
                  {view.professional.profession && (
                    <span className='block text-muted-foreground'>
                      {view.professional.profession}
                    </span>
                  )}
                  {view.professional.location && (
                    <span className='block text-muted-foreground'>
                      {view.professional.location}
                    </span>
                  )}
                </Fact>
              </div>
              <div className='space-y-1'>
                <Fact label='Client'>
                  <span className='font-medium'>{view.client.name}</span>
                  {view.client.location && (
                    <span className='block text-muted-foreground'>
                      {view.client.location}
                    </span>
                  )}
                </Fact>
                {own && (view.client.email || view.client.phone) && (
                  <div className='flex flex-wrap gap-2 pt-1'>
                    {view.client.email && (
                      <ButtonLink
                        size='sm'
                        variant='outline'
                        href={`mailto:${view.client.email}`}
                      >
                        <LuMail /> E-mail
                      </ButtonLink>
                    )}
                    {view.client.phone && (
                      <ButtonLink
                        size='sm'
                        variant='outline'
                        href={`tel:${view.client.phone}`}
                      >
                        <LuPhone /> Appeler
                      </ButtonLink>
                    )}
                  </div>
                )}
              </div>
            </dl>
          </Block>

          {(view.subject ||
            view.clientNote ||
            view.attachments.length > 0 ||
            view.meetLink) && (
            <Block title='Objet de la consultation' icon={<LuFileText />}>
              {view.subject && (
                <p className='text-sm font-medium'>{view.subject}</p>
              )}
              {view.clientNote && (
                <p className='mt-2 whitespace-pre-line text-sm text-muted-foreground'>
                  {view.clientNote}
                </p>
              )}
              {view.attachments.length > 0 && (
                <ul className='mt-3 space-y-1.5'>
                  {view.attachments.map((file) => (
                    <li
                      key={file.id}
                      className='flex items-center justify-between gap-3 rounded-lg bg-primary-soft px-3 py-2 text-sm'
                    >
                      <span className='min-w-0 truncate'>
                        {file.originalName}
                      </span>
                      <span className='shrink-0 text-xs text-muted-foreground'>
                        {size(file.sizeBytes)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {view.meetLink && (
                <ButtonLink
                  className='mt-3'
                  href={view.meetLink}
                  external
                  variant='gold'
                >
                  <LuVideo /> Rejoindre la visio
                </ButtonLink>
              )}
            </Block>
          )}

          {view.payment && (
            <Block title='Paiement' icon={<LuReceipt />}>
              <dl className='grid gap-3 sm:grid-cols-2'>
                <Fact label='Montant'>
                  {money(view.payment.amount, view.payment.currency)}
                </Fact>
                <Fact label='Statut'>
                  <Badge tone={statusTone(view.payment.status)}>
                    {statusLabel(view.payment.status)}
                  </Badge>
                </Fact>
                <Fact label='Référence'>
                  <span className='font-mono text-xs'>
                    {view.payment.orderReference}
                  </span>
                </Fact>
                <Fact label='Réglé le'>
                  {view.payment.paidAt
                    ? new Date(view.payment.paidAt).toLocaleDateString(
                        'fr-FR',
                        { day: '2-digit', month: 'long', year: 'numeric' },
                      )
                    : '—'}
                </Fact>
              </dl>
              {view.refund && (
                <p className='mt-3 rounded-xl bg-primary-soft px-3 py-2 text-sm text-primary-deep'>
                  {view.refund.message}
                </p>
              )}
              {view.payment.invoiceAvailable && (
                <ButtonLink
                  className='mt-3'
                  variant='outline'
                  external
                  href={SpaceAPI.invoiceUrl(view.payment.id)}
                >
                  <LuReceipt /> Voir la facture
                </ButtonLink>
              )}
            </Block>
          )}

          <Block title='Compte rendu partagé' icon={<LuShare2 />}>
            <p className='mb-2 text-xs text-muted-foreground'>
              Ce texte est lu par le cabinet et par le client.
            </p>
            {view.can.editNotes ? (
              <>
                <textarea
                  rows={5}
                  aria-label='Compte rendu partagé'
                  className='w-full rounded-md bg-form-field p-3 text-sm'
                  placeholder='Résumé de la consultation, recommandations, prochaines étapes…'
                  value={summary}
                  onChange={(event) => setSummary(event.target.value)}
                />
                <Button
                  className='mt-2'
                  size='sm'
                  disabled={
                    busy === 'summary' || summary === (view.summary ?? '')
                  }
                  onClick={() =>
                    run(
                      'summary',
                      () =>
                        SpaceAPI.saveNotes(view.id, {
                          consultationSummary: summary,
                        }),
                      'Compte rendu enregistré.',
                    )
                  }
                >
                  {busy === 'summary' ? 'Envoi…' : 'Enregistrer et partager'}
                </Button>
              </>
            ) : view.summary ? (
              <p className='whitespace-pre-line text-sm'>{view.summary}</p>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Le cabinet n’a pas encore partagé de compte rendu.
              </p>
            )}
          </Block>

          {own && (
            <Block title='Notes privées' icon={<LuLock />}>
              <p className='mb-2 text-xs text-muted-foreground'>
                Visibles uniquement par le cabinet et l’équipe Qanoune, jamais
                par le client.
              </p>
              {view.can.editNotes ? (
                <>
                  <textarea
                    rows={5}
                    aria-label='Notes privées'
                    className='w-full rounded-md bg-form-field p-3 text-sm'
                    placeholder='Vos observations sur le dossier, à rappeler, pièces à demander…'
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                  <Button
                    className='mt-2'
                    size='sm'
                    variant='outline'
                    disabled={
                      busy === 'notes' ||
                      notes === (view.professionalNotes ?? '')
                    }
                    onClick={() =>
                      run(
                        'notes',
                        () =>
                          SpaceAPI.saveNotes(view.id, {
                            professionalNotes: notes,
                          }),
                        'Notes enregistrées.',
                      )
                    }
                  >
                    {busy === 'notes' ? 'Envoi…' : 'Enregistrer les notes'}
                  </Button>
                </>
              ) : (
                <p className='whitespace-pre-line text-sm text-muted-foreground'>
                  {view.professionalNotes ||
                    'Les notes se rédigent sur une consultation confirmée ou terminée.'}
                </p>
              )}
            </Block>
          )}

          {view.cancellation && (
            <Notice tone='warn'>
              Annulé le{' '}
              {new Date(view.cancellation.at).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'long',
              })}
              {view.cancellation.reason ? ` — ${view.cancellation.reason}` : ''}
            </Notice>
          )}

          {(view.can.complete || view.can.cancel) && (
            <div className='flex flex-wrap gap-2'>
              {view.can.complete && (
                <Button
                  disabled={busy === 'complete'}
                  onClick={() =>
                    run(
                      'complete',
                      () => SpaceAPI.complete(view.id),
                      'Consultation marquée comme terminée.',
                    )
                  }
                >
                  <LuCheckCircle />{' '}
                  {busy === 'complete' ? 'Envoi…' : 'Marquer comme terminée'}
                </Button>
              )}
              {view.can.cancel && (
                <Button
                  variant='danger'
                  disabled={busy === 'cancel'}
                  onClick={cancel}
                >
                  {busy === 'cancel' ? 'Annulation…' : 'Annuler ce rendez-vous'}
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </SidePanel>
  )
}

export default ConsultationPanel
