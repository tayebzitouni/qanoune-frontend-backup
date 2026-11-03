import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useRef, useState } from 'react'
import {
  LuBanknote,
  LuCheckCircle2,
  LuClock3,
  LuDownload,
  LuPlus,
  LuRotateCcw,
  LuXCircle,
} from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import {
  BANK_TYPE_LABELS,
  minorMoney,
  REFUND_STATUS_TONES,
  RefundAPI,
  RefundStatus,
  RefundView,
} from '@/api/refund.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { useConfirm } from '@/components/Admin/ConfirmDialog'
import ManualRefund from '@/components/Admin/ManualRefund'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Fact,
  FilterBar,
  Hero,
  INPUT,
  Notice,
  Pills,
  SearchField,
  SidePanel,
  Skeletons,
  StatCard,
} from '@/components/Lv/ui'

const PAGE_SIZE = 20

const GATEWAYS: Record<string, string> = {
  mollie: 'Mollie (carte)',
  satim: 'SATIM (CIB / Edahabia)',
  stripe: 'Stripe',
}

const KINDS: Record<string, string> = {
  econsultation: 'E-Consultation',
  subscription: 'Abonnement / Suits',
  other: 'Paiement',
}

const when = (iso: string | null): string =>
  iso
    ? new Date(iso).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—'

const size = (bytes: number): string =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
    : `${Math.max(Math.round(bytes / 1024), 1)} Ko`

const Detail = ({
  id,
  onClose,
  onChanged,
}: {
  id: string
  onClose: () => void
  onChanged: () => void
}) => {
  const detail = useAsync(() => RefundAPI.admin.get(id), [id])
  const { ask, dialog } = useConfirm()
  const [notice, setNotice] = useState('')
  const request = detail.data
  const fileInput = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const addReceipt = async (files: File[]) => {
    setUploading(true)
    setNotice('')
    setUploadError('')
    try {
      await RefundAPI.admin.addDocuments(id, files)
      await detail.reload()
      setNotice(
        files.length > 1
          ? 'Documents ajoutés.'
          : 'Document ajouté à la demande.',
      )
      onChanged()
    } catch (e) {
      setNotice('')
      setUploadError((e as Error).message)
    } finally {
      setUploading(false)
    }
  }

  const decide = (
    next: RefundStatus,
    copy: {
      title: string
      message: React.ReactNode
      label: string
      tone?: 'danger' | 'primary'
      note?: 'required' | 'optional'
      reference?: 'required' | 'optional'
    },
  ) =>
    ask({
      title: copy.title,
      message: copy.message,
      confirmLabel: copy.label,
      tone: copy.tone,
      inputs: [
        ...(copy.note
          ? [
              {
                key: 'note',
                label:
                  next === 'refused'
                    ? 'Message pour le demandeur'
                    : 'Note (facultative)',
                multiline: true,
                required: copy.note === 'required',
                placeholder:
                  next === 'refused'
                    ? 'Expliquez pourquoi la demande est refusée.'
                    : 'Ce que le demandeur doit savoir.',
                hint: 'Ce message est lu par le demandeur.',
              },
            ]
          : []),
        ...(copy.reference
          ? [
              {
                key: 'refundReference',
                label: 'Référence du virement / du remboursement',
                required: copy.reference === 'required',
                placeholder: 'Ex. numéro de virement, date et banque',
              },
            ]
          : []),
      ],
      run: async (values) => {
        const updated = await RefundAPI.admin.decide(id, {
          status: next,
          note: values.note,
          refundReference: values.refundReference,
        })
        await detail.reload()
        setNotice(`Demande : ${updated.statusLabel.toLowerCase()}.`)
        onChanged()
      },
    })

  const enterBank = (view: RefundView) =>
    ask({
      title: 'Saisir les coordonnées reçues',
      message: `Notez le compte que ${view.requester.name} vous a communiqué (par e-mail ou par téléphone) : il sera enregistré sur la demande.`,
      confirmLabel: 'Enregistrer les coordonnées',
      inputs: [
        { key: 'bankHolderName', label: 'Titulaire du compte', required: true },
        {
          key: 'bankType',
          label: 'Type de compte',
          options: Object.entries(BANK_TYPE_LABELS).map(([value, label]) => ({
            value,
            label,
          })),
        },
        {
          key: 'bankNumber',
          label: 'Numéro',
          required: true,
          hint: 'CCP : 10 à 12 chiffres. RIP ou RIB : 20 chiffres.',
        },
      ],
      run: async (values) => {
        await AdminAPI.put(`refunds/admin/${id}/details`, values)
        await detail.reload()
        setNotice('Coordonnées enregistrées.')
        onChanged()
      },
    })

  const viaMollie = (view: RefundView) =>
    ask({
      title: 'Rembourser automatiquement sur la carte ?',
      tone: 'danger',
      confirmLabel: 'Oui, rembourser maintenant',
      message: (
        <>
          Mollie va rendre{' '}
          <strong>{minorMoney(view.amount, view.currency)}</strong> à{' '}
          {view.requester.name} sur la carte utilisée pour payer. Cette
          opération est immédiate et ne peut pas être annulée ici.
        </>
      ),
      run: async () => {
        await AdminAPI.post(`refunds/admin/${id}/mollie-refund`, {})
        await detail.reload()
        setNotice('Remboursé sur la carte via Mollie.')
        onChanged()
      },
    })

  return (
    <SidePanel
      title='Demande de remboursement'
      subtitle={
        request
          ? `${request.requester.name} · ${minorMoney(request.amount, request.currency)}`
          : undefined
      }
      onClose={onClose}
    >
      {notice && <Notice tone='success'>{notice}</Notice>}
      {(detail.error || uploadError) && (
        <Notice tone='error'>{detail.error || uploadError}</Notice>
      )}
      {!request && !detail.error && <Skeletons count={4} />}
      {request && (
        <>
          <div className='flex flex-wrap items-center gap-2'>
            <Badge tone={REFUND_STATUS_TONES[request.status]}>
              {request.statusLabel}
            </Badge>
            <Badge tone='info'>{KINDS[request.kind]}</Badge>
            <Badge tone='muted'>
              {GATEWAYS[request.gateway] ?? request.gateway}
            </Badge>
          </div>

          <Card title='Demande'>
            <dl className='grid gap-4 sm:grid-cols-2'>
              <Fact label='Demandeur'>
                <span className='font-medium'>{request.requester.name}</span>
                <span className='block text-muted-foreground'>
                  {request.requester.type === 'PRO' ? 'Cabinet' : 'Client'}
                  {request.requester.email
                    ? ` · ${request.requester.email}`
                    : ''}
                </span>
              </Fact>
              <Fact label='Montant'>
                {minorMoney(request.amount, request.currency)}
              </Fact>
              <Fact label='Demandée le'>{when(request.createdAt)}</Fact>
              <Fact label='Référence du paiement'>
                <span className='font-mono text-xs'>
                  {request.orderReference ?? '—'}
                </span>
              </Fact>
              {request.planSubscriptionId && (
                <Fact label='Abonnement'>
                  <Link
                    href={`/admin/abonnements?id=${request.planSubscriptionId}`}
                  >
                    <a className='font-medium text-primary hover:underline'>
                      Voir le détail de l’abonnement
                    </a>
                  </Link>
                </Fact>
              )}
            </dl>
            <div className='mt-4'>
              <Fact label='Motif'>
                <span className='whitespace-pre-line'>{request.reason}</span>
              </Fact>
            </div>
          </Card>

          {request.needsBankDetails && (
            <Card title='Compte à créditer'>
              {request.bankNumber ? (
                <dl className='grid gap-4 sm:grid-cols-2'>
                  <Fact label='Titulaire'>{request.bankHolderName}</Fact>
                  <Fact label='Type'>
                    {BANK_TYPE_LABELS[request.bankType ?? ''] ??
                      request.bankType}
                  </Fact>
                  <Fact label='Numéro'>
                    <span className='font-mono text-sm tracking-wide'>
                      {request.bankNumber}
                    </span>
                  </Fact>
                </dl>
              ) : (
                <Notice tone='warn'>
                  Les coordonnées bancaires n’ont pas encore été renseignées.
                  Écrivez au demandeur
                  {request.requester.email
                    ? ` (${request.requester.email})`
                    : ''}{' '}
                  : s’il a un espace, il peut les saisir depuis la rubrique
                  Paiements ; sinon, notez-les ici dès qu’il vous les a
                  envoyées.
                </Notice>
              )}
              {['pending', 'in_review', 'accepted'].includes(
                request.status,
              ) && (
                <Button
                  className='mt-3'
                  size='sm'
                  variant='outline'
                  onClick={() => enterBank(request)}
                >
                  {request.bankNumber
                    ? 'Corriger les coordonnées'
                    : 'Saisir les coordonnées reçues'}
                </Button>
              )}
            </Card>
          )}

          <Card title='Documents joints'>
            {request.documents.length ? (
              <ul className='space-y-1.5'>
                {request.documents.map((doc) => (
                  <li
                    key={doc.id}
                    className='flex items-center justify-between gap-3 rounded-lg bg-primary-soft px-3 py-2 text-sm'
                  >
                    <span className='min-w-0 truncate'>{doc.originalName}</span>
                    <span className='flex shrink-0 items-center gap-3'>
                      <span className='text-xs text-muted-foreground'>
                        {size(doc.sizeBytes)}
                      </span>
                      <a
                        href={RefundAPI.admin.documentUrl(request.id, doc.id)}
                        className='inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline'
                      >
                        <LuDownload className='size-3.5' /> Ouvrir
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Aucun document joint.
              </p>
            )}
            <input
              ref={fileInput}
              type='file'
              multiple
              accept='application/pdf,image/jpeg,image/png,image/webp'
              className='hidden'
              onChange={(event) => {
                const chosen = Array.from(event.target.files ?? [])
                event.target.value = ''
                if (chosen.length) addReceipt(chosen)
              }}
            />
            <Button
              className='mt-3'
              size='sm'
              variant='outline'
              disabled={uploading}
              onClick={() => fileInput.current?.click()}
            >
              <LuPlus />{' '}
              {uploading ? 'Envoi…' : 'Ajouter un reçu ou un document'}
            </Button>
          </Card>

          {(request.decisionNote || request.refundedAt) && (
            <Card title='Décision'>
              <dl className='grid gap-4 sm:grid-cols-2'>
                {request.decisionNote && (
                  <Fact label='Message au demandeur'>
                    <span className='whitespace-pre-line'>
                      {request.decisionNote}
                    </span>
                  </Fact>
                )}
                {request.refundedAt && (
                  <Fact label='Remboursé le'>{when(request.refundedAt)}</Fact>
                )}
                {request.refundReference && (
                  <Fact label='Référence'>{request.refundReference}</Fact>
                )}
              </dl>
            </Card>
          )}

          {['pending', 'in_review', 'accepted'].includes(request.status) && (
            <Card title='Que faire ?'>
              <div className='flex flex-wrap gap-2'>
                {request.status === 'pending' && (
                  <Button
                    variant='outline'
                    onClick={() =>
                      decide('in_review', {
                        title: 'Passer la demande en examen ?',
                        message:
                          'Le demandeur est informé que sa demande est en cours d’examen.',
                        label: 'Oui, passer en examen',
                        note: 'optional',
                      })
                    }
                  >
                    <LuClock3 /> Passer en examen
                  </Button>
                )}
                {request.status !== 'accepted' && (
                  <Button
                    variant='outline'
                    onClick={() =>
                      decide('accepted', {
                        title: 'Accepter cette demande ?',
                        message:
                          'Le demandeur est informé que sa demande est acceptée. Le remboursement reste à effectuer, puis à enregistrer ici.',
                        label: 'Oui, accepter',
                        note: 'optional',
                      })
                    }
                  >
                    <LuCheckCircle2 /> Accepter
                  </Button>
                )}
                {request.gateway === 'mollie' && (
                  <Button onClick={() => viaMollie(request)}>
                    <LuRotateCcw /> Rembourser sur la carte (Mollie)
                  </Button>
                )}
                <Button
                  onClick={() =>
                    decide('refunded', {
                      title: 'Enregistrer le remboursement ?',
                      message: (
                        <>
                          Confirmez que{' '}
                          <strong>
                            {minorMoney(request.amount, request.currency)}
                          </strong>{' '}
                          a bien été rendu à {request.requester.name}
                          {request.needsBankDetails
                            ? ' par virement'
                            : ' (hors de cette page)'}
                          . Le paiement passe à « Remboursé » et le demandeur
                          est informé.
                        </>
                      ),
                      label: 'Oui, le remboursement est fait',
                      reference:
                        request.gateway === 'satim' ? 'required' : 'optional',
                      note: 'optional',
                    })
                  }
                >
                  <LuBanknote /> Marquer remboursé
                </Button>
                <Button
                  variant='danger'
                  onClick={() =>
                    decide('refused', {
                      title: 'Refuser cette demande ?',
                      message:
                        'Le demandeur est informé du refus, avec votre message. Il ne pourra plus compléter cette demande.',
                      label: 'Oui, refuser',
                      tone: 'danger',
                      note: 'required',
                    })
                  }
                >
                  <LuXCircle /> Refuser
                </Button>
              </div>
              {request.gateway === 'satim' && (
                <p className='mt-3 text-xs text-muted-foreground'>
                  SATIM ne rembourse pas automatiquement : faites le virement
                  sur le compte ci-dessus, puis enregistrez-le avec sa
                  référence.
                </p>
              )}
            </Card>
          )}
        </>
      )}
      {dialog}
    </SidePanel>
  )
}

const Page = () => {
  const router = useRouter()
  const [status, setStatus] = useState('open')
  const [gateway, setGateway] = useState('')
  const [kind, setKind] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [opened, setOpened] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)

  // A link from the payments ledger or an abonnement (?open=) opens that request.
  const linked = router.isReady ? router.query.open : undefined
  useEffect(() => {
    if (typeof linked === 'string' && linked) setOpened(linked)
  }, [linked])

  const stats = useAsync(() => RefundAPI.admin.stats(), [])
  const list = useAsync(
    () =>
      RefundAPI.admin.list({
        status: status || undefined,
        gateway: gateway || undefined,
        kind: kind || undefined,
        q: search.trim() || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [status, gateway, kind, search, page],
  )

  const refresh = async () => {
    await Promise.all([stats.reload(), list.reload()])
  }
  const s = stats.data
  const rows = list.data?.list ?? []
  const pages = Math.max(Math.ceil((list.data?.count ?? 0) / PAGE_SIZE), 1)

  return (
    <AdminFrame title='Remboursements'>
      <Hero
        title='Remboursements'
        subtitle='Les demandes des clients et des cabinets : examinez, acceptez ou refusez, puis enregistrez le remboursement effectué. Mollie rembourse la carte ; SATIM se rembourse par virement sur le compte indiqué.'
        actions={
          <Button variant='gold' onClick={() => setAdding(true)}>
            <LuPlus /> Ajouter un remboursement
          </Button>
        }
      />

      {stats.error && <Notice tone='error'>{stats.error}</Notice>}
      <div className='mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        <StatCard
          icon={<LuClock3 />}
          value={s?.open ?? '…'}
          label='À traiter'
          hint={
            s
              ? `${s.byStatus.pending ?? 0} en attente · ${s.byStatus.in_review ?? 0} en examen · ${s.byStatus.accepted ?? 0} acceptées`
              : undefined
          }
        />
        <StatCard
          icon={<LuCheckCircle2 />}
          value={s ? s.byStatus.refunded ?? 0 : '…'}
          label='Remboursées'
          hint={
            s?.amounts
              .filter((amount) => amount.refunded)
              .map((amount) => minorMoney(amount.refunded, amount.currency))
              .join(' · ') || undefined
          }
        />
        <StatCard
          icon={<LuXCircle />}
          value={s ? s.byStatus.refused ?? 0 : '…'}
          label='Refusées'
          hint={
            s
              ? `${s.byStatus.cancelled ?? 0} retirées par le demandeur`
              : undefined
          }
        />
        <StatCard
          icon={<LuBanknote />}
          value={s?.thisMonth.requested ?? '…'}
          label='Demandes ce mois-ci'
          hint={
            s ? `${s.thisMonth.refunded} remboursées ce mois-ci` : undefined
          }
        />
      </div>

      {s && s.total > 0 && (
        <div className='mb-6 grid gap-4 lg:grid-cols-2'>
          <Card title='Montants par devise'>
            <ul className='divide-y divide-border text-sm'>
              {s.amounts.map((amount) => (
                <li
                  key={amount.currency}
                  className='grid grid-cols-[4rem_1fr_1fr_1fr] gap-2 py-2'
                >
                  <span className='font-semibold'>{amount.currency}</span>
                  <span>
                    <span className='block text-xs text-muted-foreground'>
                      Demandé
                    </span>
                    {minorMoney(amount.requested, amount.currency)}
                  </span>
                  <span>
                    <span className='block text-xs text-muted-foreground'>
                      À rembourser
                    </span>
                    {minorMoney(amount.open, amount.currency)}
                  </span>
                  <span>
                    <span className='block text-xs text-muted-foreground'>
                      Remboursé
                    </span>
                    {minorMoney(amount.refunded, amount.currency)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title='Par passerelle'>
            <ul className='divide-y divide-border text-sm'>
              {Object.entries(s.byGateway).map(([name, value]) => (
                <li
                  key={name}
                  className='flex items-center justify-between py-2'
                >
                  <span className='font-medium'>{GATEWAYS[name] ?? name}</span>
                  <span className='text-muted-foreground'>
                    {value.count} demande{value.count > 1 ? 's' : ''} ·{' '}
                    {value.refunded} remboursée{value.refunded > 1 ? 's' : ''}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      <div className='mb-4'>
        <Pills
          label='Statut'
          value={status}
          onChange={(next) => {
            setStatus(next)
            setPage(0)
          }}
          options={[
            { value: 'open', label: 'À traiter', count: s?.open },
            {
              value: 'pending',
              label: 'En attente',
              count: s?.byStatus.pending,
            },
            {
              value: 'in_review',
              label: 'En examen',
              count: s?.byStatus.in_review,
            },
            {
              value: 'accepted',
              label: 'Acceptées',
              count: s?.byStatus.accepted,
            },
            {
              value: 'refunded',
              label: 'Remboursées',
              count: s?.byStatus.refunded,
            },
            { value: 'refused', label: 'Refusées', count: s?.byStatus.refused },
            { value: '', label: 'Toutes', count: s?.total },
          ]}
        />
      </div>

      <FilterBar className='sm:grid-cols-3'>
        <SearchField
          value={search}
          onChange={(next) => {
            setSearch(next)
            setPage(0)
          }}
          placeholder='Client ou cabinet…'
        />
        <select
          aria-label='Passerelle'
          className={INPUT}
          value={gateway}
          onChange={(event) => {
            setGateway(event.target.value)
            setPage(0)
          }}
        >
          <option value=''>Toutes les passerelles</option>
          <option value='mollie'>Mollie (carte)</option>
          <option value='satim'>SATIM (CIB / Edahabia)</option>
        </select>
        <select
          aria-label='Type de paiement'
          className={INPUT}
          value={kind}
          onChange={(event) => {
            setKind(event.target.value)
            setPage(0)
          }}
        >
          <option value=''>Tous les paiements</option>
          <option value='econsultation'>E-Consultations</option>
          <option value='subscription'>Abonnements / Suits</option>
        </select>
      </FilterBar>

      {list.error && <Notice tone='error'>{list.error}</Notice>}
      {list.loading && !list.data ? (
        <Skeletons count={5} />
      ) : rows.length ? (
        <>
          <ul className='space-y-3'>
            {rows.map((request) => (
              <li
                key={request.id}
                className='flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-border bg-card p-4 shadow-card'
              >
                <div className='min-w-0 flex-1'>
                  <div className='mb-1 flex flex-wrap items-center gap-2'>
                    <Badge tone={REFUND_STATUS_TONES[request.status]}>
                      {request.statusLabel}
                    </Badge>
                    <Badge tone='info'>{KINDS[request.kind]}</Badge>
                    <Badge tone='muted'>
                      {GATEWAYS[request.gateway] ?? request.gateway}
                    </Badge>
                    {request.documents.length > 0 && (
                      <span className='text-xs text-muted-foreground'>
                        {request.documents.length} document
                        {request.documents.length > 1 ? 's' : ''}
                      </span>
                    )}
                    {request.needsBankDetails && !request.bankNumber && (
                      <Badge tone='warn'>Coordonnées manquantes</Badge>
                    )}
                  </div>
                  <p className='font-medium'>{request.requester.name}</p>
                  <p className='line-clamp-1 text-sm text-muted-foreground'>
                    {request.reason}
                  </p>
                </div>
                <div className='text-right'>
                  <p className='text-lg font-semibold tabular-nums'>
                    {minorMoney(request.amount, request.currency)}
                  </p>
                  <p className='text-xs text-muted-foreground'>
                    {when(request.createdAt)}
                  </p>
                </div>
                <Button size='sm' onClick={() => setOpened(request.id)}>
                  Traiter
                </Button>
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <div className='mt-4 flex items-center justify-between text-sm text-muted-foreground'>
              <span>
                Page {page + 1} sur {pages} · {list.data?.count} demandes
              </span>
              <div className='flex gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  Précédent
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={page + 1 >= pages}
                  onClick={() => setPage(page + 1)}
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <EmptyState icon={<LuRotateCcw />} title='Aucune demande'>
          Les demandes de remboursement des clients et des cabinets apparaîtront
          ici.
        </EmptyState>
      )}

      {opened && (
        <Detail
          id={opened}
          onClose={() => setOpened(null)}
          onChanged={refresh}
        />
      )}

      {adding && (
        <ManualRefund
          onClose={() => setAdding(false)}
          onSaved={async (view) => {
            setAdding(false)
            await refresh()
            setOpened(view.id)
          }}
        />
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
