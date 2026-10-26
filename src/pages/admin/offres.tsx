import React, { useEffect, useState } from 'react'
import { LuLock, LuAlertTriangle } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import useAsync from '@/components/Admin/useAsync'
import {
  Button,
  Card,
  cx,
  EmptyState,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  Switch,
} from '@/components/Lv/ui'
import { money } from '@/components/Space/format'

type Rail = {
  amountMajor: number
  currency: string
  termDays: number
  autoRenews: boolean
} | null

type Plan = {
  id: string
  name: string
  displayName: string
  description: string | null
  type?: string
  price: number
  priceDzd: number | null
  /** What a year paid at once costs; null: no annual option on that rail. */
  annualPrice?: number | null
  annualPriceDzd?: number | null
  termDays: number
  termDaysDzd: number | null
  isRecurring: boolean
  isPublished: boolean
  isActivated: boolean
  rank: number
  /** Priced by the server, not the row: price and term cannot be edited. */
  serverPriced: boolean
  effective: { eur: Rail; dzd: Rail }
}

const termLabel = (days?: number | null): string => {
  if (!days) return '—'
  if (days % 365 === 0) return days === 365 ? '1 an' : `${days / 365} ans`
  if (days % 30 === 0) return days === 30 ? '1 mois' : `${days / 30} mois`
  return `${days} jours`
}

const audienceOf = (plan: Plan): string => {
  if (plan.name === 'e-orientation') return 'Particuliers'
  if (plan.name.startsWith('abonnement-')) return 'Abonnement client'
  if (plan.name === 'plan-suits') return 'Cabinets'
  return 'Professionnels'
}

const priceLine = (plan: Plan): string => {
  const parts = [plan.effective.eur, plan.effective.dzd]
    .filter((rail): rail is NonNullable<Rail> => !!rail && rail.amountMajor > 0)
    .map((rail) => money(rail.amountMajor, rail.currency))
  if (parts.length) return parts.join(' · ')
  return plan.price === 0 && !plan.priceDzd ? 'Gratuit' : 'Sur mesure'
}

type Form = {
  displayName: string
  description: string
  price: string
  priceDzd: string
  annualPrice: string
  annualPriceDzd: string
  termDays: string
  termDaysDzd: string
  isRecurring: boolean
  isPublished: boolean
  isActivated: boolean
  rank: string
}

const toForm = (plan: Plan): Form => ({
  displayName: plan.displayName ?? '',
  description: plan.description ?? '',
  price: String(plan.price ?? 0),
  priceDzd: plan.priceDzd == null ? '' : String(plan.priceDzd),
  annualPrice: plan.annualPrice == null ? '' : String(plan.annualPrice),
  annualPriceDzd:
    plan.annualPriceDzd == null ? '' : String(plan.annualPriceDzd),
  termDays: String(plan.termDays ?? 30),
  termDaysDzd: plan.termDaysDzd == null ? '' : String(plan.termDaysDzd),
  isRecurring: !!plan.isRecurring,
  isPublished: !!plan.isPublished,
  isActivated: !!plan.isActivated,
  rank: String(plan.rank ?? 0),
})

/** Only what changed, typed as the API expects; an emptied dinar field clears it. */
const toPatch = (plan: Plan, form: Form): Record<string, unknown> => {
  const before = toForm(plan)
  const patch: Record<string, unknown> = {}
  if (form.displayName !== before.displayName)
    patch.displayName = form.displayName
  if (form.description !== before.description)
    patch.description = form.description
  if (form.isPublished !== before.isPublished)
    patch.isPublished = form.isPublished
  if (form.isActivated !== before.isActivated)
    patch.isActivated = form.isActivated
  if (form.rank !== before.rank) patch.rank = Number(form.rank)
  if (!plan.serverPriced) {
    if (form.price !== before.price) patch.price = Number(form.price)
    if (form.priceDzd !== before.priceDzd) {
      patch.priceDzd = form.priceDzd === '' ? null : Number(form.priceDzd)
    }
    if (form.annualPrice !== before.annualPrice) {
      patch.annualPrice =
        form.annualPrice === '' ? null : Number(form.annualPrice)
    }
    if (form.annualPriceDzd !== before.annualPriceDzd) {
      patch.annualPriceDzd =
        form.annualPriceDzd === '' ? null : Number(form.annualPriceDzd)
    }
    if (form.termDays !== before.termDays)
      patch.termDays = Number(form.termDays)
    if (form.termDaysDzd !== before.termDaysDzd) {
      patch.termDaysDzd =
        form.termDaysDzd === '' ? null : Number(form.termDaysDzd)
    }
    if (form.isRecurring !== before.isRecurring)
      patch.isRecurring = form.isRecurring
  }
  return patch
}

const Field = ({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) => (
  <label className='block text-sm'>
    {label}
    <span className='mt-1 block'>{children}</span>
    {hint && (
      <span className='mt-1 block text-xs text-muted-foreground'>{hint}</span>
    )}
  </label>
)

const Editor = ({
  plan,
  onSaved,
}: {
  plan: Plan
  onSaved: () => Promise<void>
}) => {
  const [form, setForm] = useState<Form>(() => toForm(plan))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  // Switching plan loads that plan's values into the form.
  useEffect(() => {
    setForm(toForm(plan))
    setError('')
    setDone(false)
  }, [plan])

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setDone(false)
    setForm((current) => ({ ...current, [key]: value }))
  }

  const patch = toPatch(plan, form)
  const locked = plan.serverPriced

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!Object.keys(patch).length) return
    setSaving(true)
    setError('')
    try {
      await AdminAPI.put(`plans/${plan.id}/commercial`, patch)
      await onSaved()
      setDone(true)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className='grid gap-3'>
      {locked && (
        <p className='flex gap-2 rounded-xl bg-gold/15 p-3 text-xs text-gold-foreground'>
          <LuLock className='mt-0.5 size-4 shrink-0' />
          Le tarif et la durée de cette offre sont fixés côté serveur : seuls le
          texte, le rang et la publication se modifient ici.
        </p>
      )}
      {error && <Notice tone='error'>{error}</Notice>}
      {done && <Notice tone='success'>Offre enregistrée.</Notice>}

      <Field label='Nom affiché'>
        <input
          className={INPUT}
          value={form.displayName}
          onChange={(e) => set('displayName', e.target.value)}
        />
      </Field>
      <Field label='Description'>
        <textarea
          rows={3}
          className='w-full rounded-md p-3 text-sm'
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
        />
      </Field>
      <div className='grid grid-cols-2 gap-3'>
        <Field label='Prix (EUR)'>
          <input
            type='number'
            min='0'
            step='0.01'
            disabled={locked}
            className={cx(INPUT, 'disabled:opacity-60')}
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
          />
        </Field>
        <Field label='Prix (DZD)' hint='Vide : non vendu en dinars'>
          <input
            type='number'
            min='0'
            disabled={locked}
            className={cx(INPUT, 'disabled:opacity-60')}
            value={form.priceDzd}
            onChange={(e) => set('priceDzd', e.target.value)}
          />
        </Field>
        <Field
          label='Prix annuel (EUR)'
          hint='Un an payé d’un coup. Vide : pas d’option annuelle en euros.'
        >
          <input
            type='number'
            min='0'
            step='1'
            disabled={locked}
            className={cx(INPUT, 'disabled:opacity-60')}
            value={form.annualPrice}
            onChange={(e) => set('annualPrice', e.target.value)}
          />
        </Field>
        <Field
          label='Prix annuel (DZD)'
          hint='Vide : en dinars, la durée dinar ci-dessous s’applique.'
        >
          <input
            type='number'
            min='0'
            step='1'
            disabled={locked}
            className={cx(INPUT, 'disabled:opacity-60')}
            value={form.annualPriceDzd}
            onChange={(e) => set('annualPriceDzd', e.target.value)}
          />
        </Field>
        <Field label='Durée euro (jours)'>
          <input
            type='number'
            min='1'
            disabled={locked}
            className={cx(INPUT, 'disabled:opacity-60')}
            value={form.termDays}
            onChange={(e) => set('termDays', e.target.value)}
          />
        </Field>
        <Field
          label='Durée dinar (jours)'
          hint='Le dinar (SATIM) ne se renouvelle pas seul : la durée est payée d’un coup, avec rappel avant l’échéance.'
        >
          <input
            type='number'
            min='1'
            disabled={locked}
            className={cx(INPUT, 'disabled:opacity-60')}
            value={form.termDaysDzd}
            onChange={(e) => set('termDaysDzd', e.target.value)}
          />
        </Field>
      </div>
      <Field label='Rang d’affichage' hint='Plus petit : affiché en premier'>
        <input
          type='number'
          min='0'
          className={INPUT}
          value={form.rank}
          onChange={(e) => set('rank', e.target.value)}
        />
      </Field>
      <div className='flex items-center justify-between text-sm'>
        Renouvellement automatique (euro)
        <Switch
          label='Renouvellement automatique'
          checked={form.isRecurring}
          disabled={locked}
          onChange={(v) => set('isRecurring', v)}
        />
      </div>
      <div className='flex items-center justify-between text-sm'>
        Publiée sur le site
        <Switch
          label='Publiée'
          checked={form.isPublished}
          onChange={(v) => set('isPublished', v)}
        />
      </div>
      <div className='flex items-center justify-between text-sm'>
        Offre active
        <Switch
          label='Active'
          checked={form.isActivated}
          onChange={(v) => set('isActivated', v)}
        />
      </div>
      <Button
        type='submit'
        disabled={saving || !Object.keys(patch).length}
        className='mt-2'
      >
        {saving ? 'Enregistrement…' : 'Enregistrer'}
      </Button>
    </form>
  )
}

type ConsultationTariff = {
  id: string
  name: string
  durationMinutes: number
  priceEuro: number
  priceDzd: number | null
}

/**
 * The E-Consultation's own tariff. It is not a plan: it is what the booking
 * page charges for a consultation, held on the consultation type. Changing it
 * here changes the booking page, the confirmation and the service pages.
 */
const ConsultationPrice = ({
  tariff,
  onSaved,
}: {
  tariff: ConsultationTariff
  onSaved: () => Promise<void>
}) => {
  const [euro, setEuro] = useState(String(tariff.priceEuro))
  const [dzd, setDzd] = useState(
    tariff.priceDzd == null ? '' : String(tariff.priceDzd),
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    setEuro(String(tariff.priceEuro))
    setDzd(tariff.priceDzd == null ? '' : String(tariff.priceDzd))
  }, [tariff])

  const changed =
    euro !== String(tariff.priceEuro) ||
    dzd !== (tariff.priceDzd == null ? '' : String(tariff.priceDzd))

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setDone(false)
    try {
      await AdminAPI.put(`catalogue/consultation-types/${tariff.id}`, {
        priceEuro: Number(euro),
        ...(dzd !== '' ? { priceDzd: Number(dzd) } : {}),
      })
      await onSaved()
      setDone(true)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={save}
      className='grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end'
    >
      <div className='sm:col-span-3'>
        <p className='font-semibold text-primary-deep'>{tariff.name}</p>
        <p className='text-xs text-muted-foreground'>
          {tariff.durationMinutes} minutes · payée avant le choix du créneau
        </p>
      </div>
      <Field label='Prix (EUR)'>
        <input
          type='number'
          min='0.5'
          step='0.01'
          className={INPUT}
          value={euro}
          onChange={(e) => {
            setDone(false)
            setEuro(e.target.value)
          }}
        />
      </Field>
      <Field
        label='Prix (DZD)'
        hint='Facturé aux clients basés en Algérie (SATIM)'
      >
        <input
          type='number'
          min='1'
          className={INPUT}
          value={dzd}
          onChange={(e) => {
            setDone(false)
            setDzd(e.target.value)
          }}
        />
      </Field>
      <Button type='submit' disabled={saving || !changed}>
        {saving ? 'Enregistrement…' : 'Enregistrer'}
      </Button>
      {error && (
        <div className='sm:col-span-3'>
          <Notice tone='error'>{error}</Notice>
        </div>
      )}
      {done && (
        <div className='sm:col-span-3'>
          <Notice tone='success'>Tarif enregistré.</Notice>
        </div>
      )}
    </form>
  )
}

const Page = () => {
  const tariffs = useAsync(
    () => AdminAPI.get<ConsultationTariff[]>('catalogue/consultation-types'),
    [],
  )
  const { data, loading, error, reload } = useAsync(
    () => AdminAPI.get<{ list: Plan[] }>('plans/commercial'),
    [],
  )
  const [selectedId, setSelectedId] = useState('')

  const plans = [...(data?.list ?? [])].sort((a, b) => a.rank - b.rank)
  const selected = plans.find((plan) => plan.id === selectedId) ?? plans[0]

  return (
    <AdminFrame title='Offres'>
      <Hero
        title='Offres'
        subtitle='Access, Access Plus, Suits, E-Orientation, abonnements clients et E-Consultation. Chaque prix se modifie ici et se retrouve aussitôt sur le site et au paiement.'
      />

      {error && <Notice tone='error'>{error}</Notice>}

      {loading && !data ? (
        <Skeletons count={5} />
      ) : !plans.length ? (
        <EmptyState title='Aucune offre'>Le catalogue est vide.</EmptyState>
      ) : (
        <div className='grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[1.5fr_1fr]'>
          <div className='grid gap-4 sm:grid-cols-2'>
            {plans.map((plan) => (
              <button
                key={plan.id}
                type='button'
                onClick={() => setSelectedId(plan.id)}
                className={cx(
                  'rounded-2xl border bg-card p-5 text-left shadow-card transition focus-visible:outline-2 focus-visible:outline-ring',
                  selected?.id === plan.id
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-border hover:border-primary/40',
                  !plan.isActivated && 'opacity-60',
                )}
              >
                <div className='flex items-start justify-between gap-2'>
                  <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                    {audienceOf(plan)}
                  </p>
                  {plan.serverPriced && (
                    <LuLock className='size-4 text-gold-foreground' />
                  )}
                </div>
                <p className='mt-1 font-semibold text-primary-deep'>
                  {plan.displayName}
                </p>
                <p className='mt-2 text-sm text-primary'>{priceLine(plan)}</p>
                <p className='mt-1 text-xs text-muted-foreground'>
                  {termLabel(plan.effective.eur?.termDays ?? plan.termDays)} ·
                  rang {plan.rank} ·{' '}
                  {plan.isActivated ? 'active' : 'désactivée'}
                  {!plan.isPublished && ' · non publiée'}
                </p>
              </button>
            ))}
          </div>

          {selected && (
            <Card
              title={`Modifier : ${selected.displayName}`}
              className='qanoune-form h-fit lg:sticky lg:top-20'
            >
              <Editor plan={selected} onSaved={reload} />
            </Card>
          )}
        </div>
      )}
      {(tariffs.data?.length ?? 0) > 0 && (
        <Card title='Tarif des consultations' className='qanoune-form mt-6'>
          {tariffs.data?.map((tariff) => (
            <ConsultationPrice
              key={tariff.id}
              tariff={tariff}
              onSaved={tariffs.reload}
            />
          ))}
        </Card>
      )}
      <p className='mt-4 flex items-start gap-2 text-xs text-muted-foreground'>
        <LuAlertTriangle className='mt-0.5 size-3.5 shrink-0' />
        Un changement de prix ne touche pas les abonnements déjà payés : il vaut
        pour les prochains achats.
      </p>
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
