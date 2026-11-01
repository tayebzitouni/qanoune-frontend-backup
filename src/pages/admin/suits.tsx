import React, { useState } from 'react'
import {
  LuCrown,
  LuExternalLink,
  LuKeyRound,
  LuMessageSquare,
  LuSearch,
  LuSend,
  LuVideo,
} from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import SuitsAPI from '@/api/suits.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import InternalReport from '@/components/Admin/InternalReport'
import {
  AdminSuitsRequest,
  answerRows,
  currencyFor,
  meetingText,
  SUITS_STATUS_LABELS,
  suitsStatusLabel,
  suitsStatusTone,
  TEAM_CHOICES,
} from '@/components/Admin/suitsView'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  EmptyState,
  Fact,
  FilterBar,
  Hero,
  INPUT,
  Notice,
  SidePanel,
  Skeletons,
  TableWrap,
  TBody,
  Td,
  THead,
} from '@/components/Lv/ui'
import { frenchDateTime, money } from '@/components/Space/format'

const termWords = (days: number | null): string => {
  if (!days) return '—'
  if (days === 365 || days === 366) return '1 an'
  const months = Math.round(days / 30.4)
  return months >= 2 && Math.abs(days - months * 30.4) <= 4
    ? `${months} mois`
    : `${days} jours`
}

/** One request, opened: the cabinet, what it said, the team's notes and decision. */
const RequestPanel = ({
  id,
  onClose,
  onChanged,
}: {
  id: string
  onClose: () => void
  onChanged: () => void
}) => {
  const { data, loading, error, reload } = useAsync(
    () => AdminAPI.get<AdminSuitsRequest>(`suits-applications/${id}`),
    [id],
  )
  const [notes, setNotes] = useState<string | null>(null)
  const [link, setLink] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [reply, setReply] = useState('')
  const [newSlot, setNewSlot] = useState('')
  const { data: meetingSlots } = useAsync(() => SuitsAPI.slots(), [id])
  const [working, setWorking] = useState('')
  const [message, setMessage] = useState<{
    tone: 'error' | 'success'
    text: string
  } | null>(null)

  const request = data
  const currency = currencyFor(request?.cabinet?.country ?? null)
  // The link can go out from any open request: no need to walk it through every status.
  const canSendLink =
    request &&
    ['requested', 'meeting_done', 'accepted', 'payment_sent'].includes(
      request.status,
    )

  const act = async (label: string, run: () => Promise<unknown>) => {
    setWorking(label)
    setMessage(null)
    try {
      await run()
      await reload()
      onChanged()
      return true
    } catch (caught) {
      setMessage({ tone: 'error', text: (caught as Error).message })
      return false
    } finally {
      setWorking('')
    }
  }

  const saveNotes = () =>
    act('notes', () =>
      AdminAPI.put(`suits-applications/${id}`, {
        adminNotes: notes ?? request?.adminNotes ?? '',
        meetingLink: link ?? request?.meetingLink ?? '',
      }),
    ).then((ok) => {
      if (ok) setMessage({ tone: 'success', text: 'Enregistré.' })
    })

  const setStatus = (status: string) =>
    act(`status-${status}`, () =>
      AdminAPI.put(`suits-applications/${id}`, { status }),
    )

  const sendLink = () =>
    act('link', () =>
      AdminAPI.post(`suits-applications/${id}/payment-link`, {
        amount: Number(amount || request?.amount || 0),
      }),
    ).then((ok) => {
      if (ok) {
        setMessage({
          tone: 'success',
          text: 'Le lien de paiement a été envoyé par e-mail.',
        })
      }
    })

  const sendReply = () =>
    act('reply', () =>
      AdminAPI.post(`suits-applications/${id}/reply`, { message: reply }),
    ).then((ok) => {
      if (ok) {
        setReply('')
        setMessage({
          tone: 'success',
          text: 'Votre réponse a été envoyée par e-mail au cabinet.',
        })
      }
    })

  const retryMeeting = () =>
    act('meeting', () => AdminAPI.post(`suits-applications/${id}/meeting`, {}))

  const moveMeeting = () =>
    act('move', () =>
      AdminAPI.post(`suits-applications/${id}/meeting`, { meetingAt: newSlot }),
    ).then((ok) => {
      if (ok) setNewSlot('')
    })

  const grantAccess = () => {
    if (
      !window.confirm(
        'Ouvrir le compte de ce cabinet ? Il pourra se connecter à son espace professionnel et recevra un e-mail.',
      )
    ) {
      return Promise.resolve()
    }
    return act('access', () =>
      AdminAPI.post(`suits-applications/${id}/grant-access`, {}),
    ).then((ok) => {
      if (ok) {
        setMessage({
          tone: 'success',
          text: 'Le compte est ouvert : le cabinet a reçu un e-mail pour se connecter.',
        })
      }
    })
  }

  return (
    <SidePanel
      title={request?.cabinet?.name ?? 'Demande Suits'}
      subtitle={request ? suitsStatusLabel(request.status) : undefined}
      onClose={onClose}
    >
      {loading && !request ? <Skeletons count={5} /> : null}
      {error && <Notice tone='error'>{error}</Notice>}
      {message && <Notice tone={message.tone}>{message.text}</Notice>}

      {request && (
        <>
          <section className='rounded-xl border border-border bg-card p-4'>
            <h3 className='mb-3 text-sm font-semibold text-primary-deep'>
              Le cabinet
            </h3>
            <dl className='grid gap-3 sm:grid-cols-2'>
              <Fact label='Nom'>{request.cabinet?.name ?? '—'}</Fact>
              <Fact label='Nom du cabinet'>
                {request.cabinet?.cabinetName ?? '—'}
              </Fact>
              <Fact label='Profession'>
                {request.cabinet?.profession ?? '—'}
              </Fact>
              <Fact label='Pays · ville'>
                {[request.cabinet?.country, request.cabinet?.city]
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </Fact>
              <Fact label='E-mail'>
                {request.cabinet?.email ?? '—'}{' '}
                {request.cabinet && (
                  <Badge
                    tone={request.cabinet.emailConfirmed ? 'success' : 'warn'}
                  >
                    {request.cabinet.emailConfirmed
                      ? 'confirmé'
                      : 'à confirmer'}
                  </Badge>
                )}
              </Fact>
              <Fact label='Téléphone'>{request.cabinet?.phone ?? '—'}</Fact>
              <Fact label='Pièces envoyées'>
                {request.cabinet &&
                (request.cabinet.hasIdentityCard ||
                  request.cabinet.hasProfessionalCard) ? (
                  <span className='flex flex-wrap gap-x-4 gap-y-1'>
                    {request.cabinet.hasIdentityCard && (
                      <a
                        className='text-primary hover:underline'
                        href={`/api/admin-proxy/accounts/${request.cabinet.id}/document/identity`}
                      >
                        Carte d’identité
                      </a>
                    )}
                    {request.cabinet.hasProfessionalCard && (
                      <a
                        className='text-primary hover:underline'
                        href={`/api/admin-proxy/accounts/${request.cabinet.id}/document/professional`}
                      >
                        Carte professionnelle
                      </a>
                    )}
                  </span>
                ) : request.cabinet ? (
                  'aucune'
                ) : (
                  '—'
                )}
              </Fact>
              <Fact label='Fiche cabinet'>
                {request.cabinet ? (
                  <a
                    href={`/admin/cabinets/${request.cabinet.id}`}
                    className='inline-flex items-center gap-1 text-primary hover:underline'
                  >
                    Ouvrir <LuExternalLink className='size-3.5' />
                  </a>
                ) : (
                  '—'
                )}
              </Fact>
            </dl>
          </section>

          <section className='rounded-xl border border-border bg-card p-4'>
            <h3 className='mb-3 text-sm font-semibold text-primary-deep'>
              Rendez-vous d’étude
            </h3>
            <p className='text-sm'>{meetingText(request.meetingAt)}</p>
            {request.meetingLink ? (
              <p className='mt-2 flex flex-wrap items-center gap-2 text-sm'>
                <a
                  href={request.meetingLink}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90'
                >
                  <LuVideo className='size-3.5' /> Rejoindre la visioconférence
                </a>
                <Badge tone={request.meetingLinkGenerated ? 'success' : 'info'}>
                  {request.meetingLinkGenerated
                    ? 'Lien Google Meet généré'
                    : 'Lien ajouté par l’équipe'}
                </Badge>
              </p>
            ) : (
              <div className='mt-2 space-y-2 text-sm'>
                <Notice tone='warn'>
                  {request.meetingSyncStatus === 'not_configured'
                    ? 'Google Calendar n’est pas configuré : aucun lien Meet automatique n’a été généré.'
                    : request.meetingSyncStatus === 'pending'
                      ? 'L’événement existe, mais Google n’a pas encore fourni le lien Meet.'
                      : request.meetingSyncStatus === 'cancelled'
                        ? 'Le rendez-vous est annulé.'
                        : 'Aucun lien Meet automatique disponible. Réessayez ou ajoutez un lien manuellement.'}
                </Notice>
                {request.meetingSyncError && (
                  <p className='text-xs text-muted-foreground'>
                    État technique : {request.meetingSyncError}
                  </p>
                )}
                {request.meetingAt && request.status !== 'refused' && (
                  <Button
                    size='sm'
                    variant='outline'
                    disabled={Boolean(working)}
                    onClick={retryMeeting}
                  >
                    {working === 'meeting'
                      ? 'Vérification…'
                      : 'Réessayer Google Meet'}
                  </Button>
                )}
              </div>
            )}
            {request.status === 'requested' && (
              <div className='mt-3 flex flex-wrap items-end gap-2'>
                <label className='qanoune-form min-w-0 flex-1 text-sm'>
                  <span className='mb-1 block'>
                    Déplacer le rendez-vous (heure d’Alger)
                  </span>
                  <select
                    className={INPUT}
                    value={newSlot}
                    onChange={(event) => setNewSlot(event.target.value)}
                  >
                    <option value=''>Choisir un autre créneau</option>
                    {(meetingSlots ?? []).map((slot) => (
                      <option key={slot} value={slot}>
                        {meetingText(slot)}
                      </option>
                    ))}
                  </select>
                </label>
                <Button
                  size='sm'
                  variant='outline'
                  disabled={!newSlot || Boolean(working)}
                  onClick={moveMeeting}
                >
                  {working === 'move' ? 'Déplacement…' : 'Déplacer'}
                </Button>
              </div>
            )}
            <label className='qanoune-form mt-3 block text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Lien de visioconférence
              </span>
              <input
                className={INPUT}
                placeholder='https://…'
                value={link ?? request.meetingLink ?? ''}
                onChange={(event) => setLink(event.target.value)}
              />
              <span className='mt-1 block text-xs text-muted-foreground'>
                Enregistrer un lien l’envoie au cabinet avec la confirmation du
                rendez-vous.
              </span>
            </label>
          </section>

          <section className='rounded-xl border border-border bg-card p-4'>
            <h3 className='mb-1 flex items-center gap-2 text-sm font-semibold text-primary-deep'>
              <LuMessageSquare className='size-4' /> Répondre au cabinet
            </h3>
            <p className='mb-2 text-xs text-muted-foreground'>
              Un e-mail part à{' '}
              {request.cabinet?.email ?? 'l’adresse du cabinet'} avec votre
              message et le lien de la visioconférence : il peut répondre
              directement.
            </p>
            <textarea
              className='qanoune-form min-h-24 w-full rounded-md border border-transparent bg-form-field p-3 text-sm focus-visible:outline-2 focus-visible:outline-ring'
              placeholder='Bonjour, nous confirmons votre rendez-vous…'
              maxLength={3000}
              value={reply}
              onChange={(event) => setReply(event.target.value)}
            />
            <div className='mt-3 flex justify-end'>
              <Button
                disabled={working === 'reply' || !reply.trim()}
                onClick={sendReply}
              >
                <LuSend />{' '}
                {working === 'reply' ? 'Envoi…' : 'Envoyer la réponse'}
              </Button>
            </div>
          </section>

          <section className='rounded-xl border border-border bg-card p-4'>
            <h3 className='mb-3 text-sm font-semibold text-primary-deep'>
              Ce que le cabinet a déclaré
            </h3>
            {answerRows(request.answers).length ? (
              <dl className='grid gap-3 sm:grid-cols-2'>
                {answerRows(request.answers).map((row) => (
                  <Fact key={row.label} label={row.label}>
                    {row.value}
                  </Fact>
                ))}
              </dl>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Rien pour l’instant.
              </p>
            )}
          </section>

          {request.meetingAt && (
            <section className='rounded-xl border border-border bg-card p-4'>
              <h3 className='mb-3 text-sm font-semibold text-primary-deep'>
                Compte rendu interne du rendez-vous
              </h3>
              <InternalReport kind='suits' id={request.id} />
            </section>
          )}

          <section className='rounded-xl border border-border bg-card p-4'>
            <h3 className='mb-3 text-sm font-semibold text-primary-deep'>
              Notes de l’équipe
            </h3>
            <p className='mb-2 text-xs text-muted-foreground'>
              Privées : le cabinet ne les voit jamais.
            </p>
            <textarea
              className='qanoune-form min-h-28 w-full rounded-md border border-transparent bg-form-field p-3 text-sm focus-visible:outline-2 focus-visible:outline-ring'
              placeholder='Compte rendu du rendez-vous, points à vérifier…'
              maxLength={5000}
              value={notes ?? request.adminNotes ?? ''}
              onChange={(event) => setNotes(event.target.value)}
            />
            <div className='mt-3 flex justify-end'>
              <Button disabled={working === 'notes'} onClick={saveNotes}>
                {working === 'notes'
                  ? 'Enregistrement…'
                  : 'Enregistrer les notes'}
              </Button>
            </div>
          </section>

          <section className='rounded-xl border border-border bg-card p-4'>
            <h3 className='mb-3 text-sm font-semibold text-primary-deep'>
              Décision
            </h3>
            {request.status === 'paid' ? (
              <div className='space-y-3'>
                <p className='text-sm'>
                  Payée.{' '}
                  {request.amount !== null &&
                    `${money(request.amount, request.currency ?? 'EUR')} pour ${termWords(
                      request.termDays,
                    )}.`}
                </p>
                {request.accessGranted ? (
                  <Badge tone='success'>
                    Accès ouvert : le cabinet peut se connecter
                  </Badge>
                ) : (
                  <div className='rounded-lg border border-gold/40 bg-gold/10 p-3'>
                    <p className='text-sm text-primary-deep'>
                      Le cabinet a payé mais ne peut pas encore se connecter.
                      Ouvrez son compte pour qu’il accède à son espace
                      professionnel.
                    </p>
                    <Button
                      className='mt-3'
                      variant='gold'
                      disabled={working === 'access'}
                      onClick={grantAccess}
                    >
                      <LuKeyRound />{' '}
                      {working === 'access'
                        ? 'Ouverture…'
                        : 'Donner l’accès au compte'}
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className='flex flex-wrap gap-2'>
                {TEAM_CHOICES.map(([value, label]) => (
                  <Button
                    key={value}
                    size='sm'
                    variant={
                      request.status === value ||
                      (value === 'accepted' &&
                        request.status === 'payment_sent')
                        ? 'primary'
                        : 'outline'
                    }
                    disabled={Boolean(working)}
                    onClick={() => setStatus(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}
            {request.decidedAt && (
              <p className='mt-2 text-xs text-muted-foreground'>
                Décision du {frenchDateTime(request.decidedAt)}.
              </p>
            )}
          </section>

          {canSendLink && (
            <section className='rounded-xl border border-primary/30 bg-primary-soft p-4'>
              <h3 className='mb-1 text-sm font-semibold text-primary-deep'>
                Envoyer le lien de paiement
              </h3>
              <p className='mb-3 text-xs text-primary-deep/80'>
                Le cabinet reçoit un e-mail avec un lien personnel vers le
                paiement sécurisé, au montant convenu. La devise suit son pays :{' '}
                <strong>
                  {currency === 'DZD' ? 'dinars (SATIM)' : 'euros (Mollie)'}
                </strong>
                .
              </p>
              <div className='qanoune-form grid gap-3 sm:grid-cols-2'>
                <label className='text-sm'>
                  <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                    Montant ({currency === 'DZD' ? 'DZD' : '€'})
                  </span>
                  <input
                    className={INPUT}
                    inputMode='numeric'
                    placeholder={
                      request.amount ? String(request.amount) : 'Ex. 1200'
                    }
                    value={amount}
                    onChange={(event) =>
                      setAmount(event.target.value.replace(/\D/g, ''))
                    }
                  />
                </label>
                <div className='text-sm'>
                  <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                    Durée
                  </span>
                  <p className='flex h-10 items-center rounded-md bg-form-field px-3'>
                    1 an (toujours)
                  </p>
                </div>
              </div>
              <div className='mt-3 flex items-center justify-between gap-3'>
                <span className='text-xs text-primary-deep/80'>
                  {request.paymentLinkSentAt
                    ? `Dernier envoi : ${frenchDateTime(request.paymentLinkSentAt)}`
                    : 'Pas encore envoyé'}
                </span>
                <Button
                  variant='gold'
                  disabled={working === 'link' || !(amount || request.amount)}
                  onClick={sendLink}
                >
                  <LuSend />{' '}
                  {request.status === 'payment_sent'
                    ? 'Renvoyer le lien'
                    : 'Envoyer le lien'}
                </Button>
              </div>
            </section>
          )}
        </>
      )}
    </SidePanel>
  )
}

const Page = () => {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [opened, setOpened] = useState<string | null>(null)

  const { data, loading, error, reload } = useAsync(
    () =>
      AdminAPI.get<AdminSuitsRequest[]>('suits-applications', {
        status: status || undefined,
        q: search.trim() || undefined,
      }),
    [status, search],
  )
  const rows = data ?? []

  return (
    <AdminFrame title='Demandes Suits'>
      <Hero
        title='Demandes Suits'
        subtitle='Les cabinets qui demandent le plan Suits : leur rendez-vous d’étude, vos notes, votre décision et le lien de paiement.'
      />

      <FilterBar className='sm:grid-cols-2 sm:max-w-2xl'>
        <label className='relative'>
          <span className='sr-only'>Rechercher</span>
          <LuSearch className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <input
            className={`${INPUT} pl-9`}
            placeholder='Cabinet, e-mail…'
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label>
          <span className='sr-only'>Statut</span>
          <select
            className={INPUT}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value=''>Tous les statuts</option>
            {Object.entries(SUITS_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </FilterBar>

      {error && <Notice tone='error'>{error}</Notice>}

      {loading && !data ? (
        <Skeletons count={5} />
      ) : rows.length ? (
        <TableWrap>
          <THead
            columns={[
              'Cabinet',
              'Profession',
              'Pays',
              'Rendez-vous',
              'Statut',
              'Reçue le',
              'Actions',
            ]}
          />
          <TBody>
            {rows.map((row) => (
              <tr key={row.id} className='hover:bg-muted/40'>
                <Td>
                  <div className='font-medium'>{row.cabinet?.name ?? '—'}</div>
                  <div className='text-xs text-muted-foreground'>
                    {row.cabinet?.cabinetName ?? row.cabinet?.email ?? ''}
                  </div>
                </Td>
                <Td>{row.cabinet?.profession ?? '—'}</Td>
                <Td>{row.cabinet?.country ?? '—'}</Td>
                <Td className='whitespace-nowrap'>
                  {meetingText(row.meetingAt)}
                </Td>
                <Td>
                  <Badge tone={suitsStatusTone(row.status)}>
                    {suitsStatusLabel(row.status)}
                  </Badge>
                  {row.status === 'paid' && !row.accessGranted && (
                    <div className='mt-1'>
                      <Badge tone='warn'>Accès à ouvrir</Badge>
                    </div>
                  )}
                </Td>
                <Td className='whitespace-nowrap'>
                  {frenchDateTime(row.createdAt)}
                </Td>
                <Td>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => setOpened(row.id)}
                  >
                    Ouvrir
                  </Button>
                </Td>
              </tr>
            ))}
          </TBody>
        </TableWrap>
      ) : (
        <EmptyState icon={<LuCrown />} title='Aucune demande Suits'>
          Les demandes apparaîtront ici dès qu’un cabinet aura réservé son
          rendez-vous d’étude.
        </EmptyState>
      )}

      {opened && (
        <RequestPanel
          id={opened}
          onClose={() => setOpened(null)}
          onChanged={reload}
        />
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
