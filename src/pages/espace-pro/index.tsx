import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import { LuCheck, LuMapPin, LuPencil, LuX } from 'react-icons/lu'

import api from '@/api'
import AccountAPI, { AccountError } from '@/api/account.api'
import BookingAPI, { ProfessionalInboxMessage } from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ProAccount } from '@/api/models/proAccount'
import SpaceAPI, { AccountSpace } from '@/api/space.api'
import AvatarUploader from '@/components/EspacePro/AvatarUploader'
import {
  ProSection,
  PRO_SECTIONS,
  cabinetNav,
  hrefFor,
} from '@/components/EspacePro/cabinetNav'
import DashboardSection from '@/components/EspacePro/DashboardSection'
import DocumentSlot from '@/components/EspacePro/DocumentSlot'
import {
  ProfileForm,
  activePlanName,
  isVerificationPending,
  toProfileForm,
  toUpdatePayload,
} from '@/components/EspacePro/profileMapping'
import SpaceFrame from '@/components/Lv/SpaceFrame'
import {
  Badge,
  Button,
  Card,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  cx,
} from '@/components/Lv/ui'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import ConsultationPanel from '@/components/Space/ConsultationPanel'
import { frenchDate } from '@/components/Space/format'
import { NotificationBell } from '@/components/Space/Notifications'

/*
 * Espace professionnel — the pro's own space.
 *
 * Reads and edits the signed-in professional's own account through
 * /api/account, which fixes the account id from the session so a pro can only
 * touch their own record. The other sections (dashboard, appointments,
 * availability, billing…) read the same real data through DashboardSection.
 *
 * Each card of the profile edits in place behind its pencil. Every save sends
 * the whole account, because the update contract requires the always-present
 * fields (name, sex, activation) on every call — so one form state backs all the
 * cards and a section save flushes the lot.
 *
 * Deliberately not wired yet, and marked as such in the UI rather than faked:
 *  - Présence digitale (website + social links need new coordinate types on the
 *    back end — see the onboarding/profile specs).
 */

const PLANS = [
  { name: 'plan-marhaba', label: 'Access' },
  { name: 'plan-oustad', label: 'Access Plus' },
  { name: 'plan-suits', label: 'Access Suits' },
]

type Section = 'apropos' | 'information' | null

const Page = () => {
  const router = useRouter()
  const { session, loading: sessionLoading, signOut } = useSession()

  const [account, setAccount] = useState<ProAccount | null>(null)
  const [form, setForm] = useState<ProfileForm | null>(null)
  const [editing, setEditing] = useState<Section>(null)
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(false)
  const [messages, setMessages] = useState<ProfessionalInboxMessage[]>([])
  const [openConsultation, setOpenConsultation] = useState<string | null>(null)

  const requestedSection =
    typeof router.query.section === 'string'
      ? router.query.section
      : 'dashboard'
  const section: ProSection = PRO_SECTIONS.includes(
    requestedSection as ProSection,
  )
    ? (requestedSection as ProSection)
    : 'dashboard'

  const accountType = session?.accountType?.toUpperCase() ?? ''
  const signedIn = !sessionLoading && Boolean(session) && accountType === 'PRO'
  const [space, setSpace] = useState<AccountSpace | null>(null)

  // Another kind of account has its own place: a client's space is on the
  // site, the team's is the admin back-office. Send them there instead of
  // showing a cabinet profile that cannot load for them.
  useEffect(() => {
    if (sessionLoading || !session) return
    if (accountType === 'CLIENT') router.replace('/mon-espace')
    if (accountType === 'ADMIN') window.location.assign('/admin')
  }, [sessionLoading, session, accountType, router])

  /** Real countries/cities (same GET /countries used by Annuaire and signup). */
  const [countries, setCountries] = useState<FlatCountry[]>([])
  const [cities, setCities] = useState<FlatCity[]>([])
  useEffect(() => {
    let cancelled = false
    api
      .getCountries()
      .then((res) => {
        if (!cancelled) {
          setCountries(res.countries)
          setCities(res.cities)
        }
      })
      .catch(() => {
        // Country/city stay free text below if this fails.
      })
    return () => {
      cancelled = true
    }
  }, [])
  const countryOptions = countries.length
    ? [...countries.map((c) => c.displayName), 'Autre pays']
    : []
  const citiesForCountry = cities.filter(
    (c) => c.country === form?.address.country,
  )

  // A visitor with no session cannot have an espace. Send them to sign in and
  // back. `replace` so Back does not bounce them straight out again.
  useEffect(() => {
    if (!sessionLoading && !session) {
      router.replace(signInHref('/espace-pro'))
    }
  }, [sessionLoading, session, router])

  const load = useCallback(async () => {
    try {
      const fetched = await AccountAPI.getMine()
      setAccount(fetched)
      setForm(toProfileForm(fetched))
    } catch (error) {
      setLoadError(
        error instanceof AccountError
          ? error.message
          : 'Impossible de charger votre profil',
      )
    }
  }, [])

  useEffect(() => {
    if (signedIn) load()
  }, [signedIn, load])

  // Subscription, payments and invoices-to-be: the same reading the admin
  // dashboard has of this cabinet.
  useEffect(() => {
    if (!signedIn) return
    SpaceAPI.mine()
      .then(setSpace)
      .catch(() => setSpace(null))
  }, [signedIn])

  const loadBookings = useCallback(() => {
    setAppointmentsLoading(true)
    return Promise.all([
      BookingAPI.professional(),
      BookingAPI.professionalMessages(),
    ])
      .then(([nextAppointments, nextMessages]) => {
        setAppointments(nextAppointments)
        setMessages(nextMessages)
      })
      .catch(() => {
        setAppointments([])
        setMessages([])
      })
      .finally(() => setAppointmentsLoading(false))
  }, [])

  useEffect(() => {
    if (signedIn) loadBookings()
  }, [signedIn, loadBookings])

  /** Something changed in a consultation: the agenda and the payments follow. */
  const refreshAfterChange = useCallback(() => {
    loadBookings()
    SpaceAPI.mine()
      .then(setSpace)
      .catch(() => undefined)
  }, [loadBookings])

  const set = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f))

  const setAddress = (key: keyof ProfileForm['address'], value: string) =>
    setForm((f) => (f ? { ...f, address: { ...f.address, [key]: value } } : f))

  const cancel = () => {
    if (account) setForm(toProfileForm(account))
    setEditing(null)
    setSaveError('')
  }

  const save = async () => {
    if (!form || !account) return
    setSaving(true)
    setSaveError('')
    try {
      // The address lives in the Information card. Only that section may send
      // it — the back end delete-and-reinserts addresses whenever one is
      // present, so an "À propos" save must not carry the address, or it would
      // collapse the pro's addresses as a side effect.
      const updated = await AccountAPI.updateMine(
        toUpdatePayload(form, account, {
          includeAddress: editing === 'information',
        }),
      )
      setAccount(updated)
      setForm(toProfileForm(updated))
      setEditing(null)
    } catch (error) {
      setSaveError(
        error instanceof AccountError
          ? error.message
          : 'Votre profil n’a pas pu être enregistré',
      )
    }
    setSaving(false)
  }

  const fullName = form
    ? `${form.firstName} ${form.lastName}`.trim() || session?.firstName || ''
    : ''
  const plan = account ? activePlanName(account) : null
  const waiting = sessionLoading || !session || accountType !== 'PRO'

  return (
    <SpaceFrame
      title='Espace cabinet'
      spaceLabel='Espace cabinet'
      groups={cabinetNav(section, { messages: messages.length || undefined })}
      user={{ name: fullName || 'Mon cabinet', role: 'Cabinet partenaire' }}
      waiting={waiting}
      headerExtra={<NotificationBell allHref={hrefFor('notifications')} />}
      onLogout={async () => {
        await signOut()
        router.replace('/')
      }}
    >
      {loadError && <Notice tone='error'>{loadError}</Notice>}

      {account && isVerificationPending(account) && (
        <Notice tone='warn'>
          Votre compte Access Suits est en attente de vérification. Vous pouvez
          compléter votre profil ; il apparaîtra dans l’annuaire une fois vos
          pièces validées par notre équipe.
        </Notice>
      )}

      {!form && !loadError && <Skeletons count={4} />}

      {form && section === 'home' && (
        <>
          <Hero
            title='Mon profil'
            subtitle='Ce que les clients voient de votre cabinet, et ce que l’équipe Qanoune vérifie.'
          />
          <div className='grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]'>
            {/* ---- left column: identity card ---- */}
            <aside className='space-y-6'>
              <Card>
                <div className='flex flex-col items-center text-center'>
                  <AvatarUploader
                    name={fullName || '?'}
                    src={
                      (account as unknown as { avatar?: string | null } | null)
                        ?.avatar
                    }
                    onUploaded={load}
                  />
                  <h2 className='mt-3 text-lg font-semibold text-primary-deep'>
                    {fullName || '—'}
                  </h2>
                  <p className='text-sm text-muted-foreground'>
                    {form.profession || 'Professionnel'}
                  </p>
                </div>
                <div className='mt-4 grid grid-cols-2 gap-3 text-center'>
                  <div className='rounded-xl bg-primary-soft p-3'>
                    <strong className='block text-lg text-primary-deep'>
                      {form.visitCount}
                    </strong>
                    <span className='text-xs text-muted-foreground'>
                      visites
                    </span>
                  </div>
                  <div className='rounded-xl bg-primary-soft p-3'>
                    <strong className='block text-lg text-primary-deep'>
                      {form.phoneClickCount}
                    </strong>
                    <span className='text-xs text-muted-foreground'>
                      clics téléphone
                    </span>
                  </div>
                </div>
              </Card>

              <Card title='Plan d’abonnement'>
                <ul className='space-y-2'>
                  {PLANS.map((p) => {
                    const active = plan === p.name
                    return (
                      <li
                        key={p.name}
                        className={cx(
                          'flex items-center justify-between rounded-xl border px-3 py-2 text-sm',
                          active
                            ? 'border-gold bg-gold/10 font-medium text-primary-deep'
                            : 'border-border text-muted-foreground',
                        )}
                      >
                        <span>{p.label}</span>
                        {active && <Badge tone='warn'>Actuel</Badge>}
                      </li>
                    )
                  })}
                </ul>
                {space?.subscription?.expireAt && (
                  <p className='mt-3 text-xs text-muted-foreground'>
                    {space.subscription.planDisplayName} · valable jusqu’au{' '}
                    {frenchDate(space.subscription.expireAt)}.
                  </p>
                )}
                <a
                  className='mt-3 inline-block text-sm font-medium text-primary hover:underline'
                  href='mailto:contact@qanoune.com?subject=Changer%20de%20formule'
                >
                  Changer de formule →
                </a>
              </Card>
            </aside>

            {/* ---- right column: the editable cards ---- */}
            <div className='space-y-6'>
              {saveError && <Notice tone='error'>{saveError}</Notice>}

              <Card
                title='À propos'
                action={
                  <EditControls
                    editing={editing === 'apropos'}
                    saving={saving}
                    onEdit={() => setEditing('apropos')}
                    onCancel={cancel}
                    onSave={save}
                  />
                }
              >
                <div className='space-y-4'>
                  <Field
                    label='Profession'
                    readOnly={editing !== 'apropos'}
                    value={form.profession}
                  >
                    <input
                      className={INPUT}
                      value={form.profession}
                      onChange={(e) => set('profession', e.target.value)}
                    />
                  </Field>
                  <Field
                    label='Présentation'
                    readOnly={editing !== 'apropos'}
                    value={form.description}
                  >
                    <textarea
                      className={cx(INPUT, 'h-auto py-2')}
                      rows={5}
                      value={form.description}
                      onChange={(e) => set('description', e.target.value)}
                    />
                  </Field>
                </div>
              </Card>

              <Card
                title='Information'
                action={
                  <EditControls
                    editing={editing === 'information'}
                    saving={saving}
                    onEdit={() => setEditing('information')}
                    onCancel={cancel}
                    onSave={save}
                  />
                }
              >
                {(() => {
                  const ro = editing !== 'information'
                  return (
                    <div className='grid gap-4 sm:grid-cols-2'>
                      <Field
                        label='Nom & prénom'
                        readOnly={ro}
                        value={fullName}
                      >
                        <div className='grid grid-cols-2 gap-2'>
                          <input
                            className={INPUT}
                            placeholder='Prénom'
                            value={form.firstName}
                            onChange={(e) => set('firstName', e.target.value)}
                          />
                          <input
                            className={INPUT}
                            placeholder='Nom'
                            value={form.lastName}
                            onChange={(e) => set('lastName', e.target.value)}
                          />
                        </div>
                      </Field>

                      <Field
                        label='Genre'
                        readOnly={ro}
                        value={
                          form.sex === 'homme'
                            ? 'Homme'
                            : form.sex === 'femme'
                              ? 'Femme'
                              : ''
                        }
                      >
                        <select
                          className={INPUT}
                          value={form.sex}
                          onChange={(e) => set('sex', e.target.value)}
                        >
                          <option value=''>—</option>
                          <option value='homme'>Homme</option>
                          <option value='femme'>Femme</option>
                        </select>
                      </Field>

                      <Field
                        label='Téléphone'
                        readOnly={ro}
                        value={form.phone}
                        note='Le numéro ne s’affiche au public que dans les plans Plus et Suits.'
                      >
                        <input
                          className={INPUT}
                          value={form.phone}
                          onChange={(e) => set('phone', e.target.value)}
                        />
                      </Field>

                      <Field
                        label='E-mail professionnel'
                        readOnly={ro}
                        value={form.email}
                      >
                        <input
                          className={INPUT}
                          type='email'
                          value={form.email}
                          onChange={(e) => set('email', e.target.value)}
                        />
                      </Field>

                      <div className='sm:col-span-2'>
                        <Label>Adresse</Label>
                        {ro ? (
                          <p className='flex items-center gap-1.5 text-sm'>
                            <LuMapPin className='size-4 text-primary' />
                            {form.remote
                              ? `${form.address.city || '—'} (à distance)`
                              : [
                                  form.address.street,
                                  form.address.zipcode,
                                  form.address.city,
                                  form.address.country,
                                ]
                                  .filter(Boolean)
                                  .join(', ') || '—'}
                          </p>
                        ) : (
                          <div className='space-y-2'>
                            <input
                              className={INPUT}
                              placeholder='Ex : rue du bon coeur'
                              value={form.address.street}
                              disabled={form.remote}
                              onChange={(e) =>
                                setAddress('street', e.target.value)
                              }
                            />
                            <div className='grid gap-2 sm:grid-cols-3'>
                              <input
                                className={INPUT}
                                placeholder='Code postal'
                                value={form.address.zipcode}
                                disabled={form.remote}
                                onChange={(e) =>
                                  setAddress('zipcode', e.target.value)
                                }
                              />
                              {countryOptions.length > 0 ? (
                                <select
                                  className={INPUT}
                                  aria-label='Pays'
                                  value={form.address.country}
                                  disabled={form.remote}
                                  onChange={(e) => {
                                    setAddress('country', e.target.value)
                                    // A city from the previous country does
                                    // not exist in the new one's list.
                                    setAddress('city', '')
                                  }}
                                >
                                  <option value=''>Pays</option>
                                  {countryOptions.map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  className={INPUT}
                                  placeholder='Pays'
                                  value={form.address.country}
                                  disabled={form.remote}
                                  onChange={(e) =>
                                    setAddress('country', e.target.value)
                                  }
                                />
                              )}
                              {cities.length > 0 && !form.address.country ? (
                                <select
                                  className={INPUT}
                                  aria-label='Ville'
                                  value=''
                                  disabled
                                >
                                  <option value=''>
                                    Choisissez d&apos;abord un pays
                                  </option>
                                </select>
                              ) : citiesForCountry.length > 0 ? (
                                <select
                                  className={INPUT}
                                  aria-label='Ville'
                                  value={form.address.city}
                                  disabled={
                                    form.remote || !form.address.country
                                  }
                                  onChange={(e) =>
                                    setAddress('city', e.target.value)
                                  }
                                >
                                  <option value=''>Ville</option>
                                  {citiesForCountry.map((c) => (
                                    <option key={c.slug} value={c.displayName}>
                                      {c.displayName}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  className={INPUT}
                                  placeholder='Ville'
                                  value={form.address.city}
                                  disabled={form.remote}
                                  onChange={(e) =>
                                    setAddress('city', e.target.value)
                                  }
                                />
                              )}
                            </div>
                            <label className='flex items-start gap-2 text-sm'>
                              <input
                                type='checkbox'
                                className='mt-1'
                                checked={form.remote}
                                onChange={(e) =>
                                  set('remote', e.target.checked)
                                }
                              />
                              <span>
                                Je n’ai pas encore d’adresse ou j’exerce à
                                distance (je remplis uniquement la ville)
                              </span>
                            </label>
                          </div>
                        )}
                      </div>

                      <div className='sm:col-span-2'>
                        <Label>Compétences</Label>
                        {ro ? (
                          <div className='flex flex-wrap gap-2'>
                            {form.skills.length ? (
                              form.skills.map((s) => (
                                <Badge tone='info' key={s}>
                                  {s}
                                </Badge>
                              ))
                            ) : (
                              <span className='text-sm text-muted-foreground'>
                                —
                              </span>
                            )}
                          </div>
                        ) : (
                          <textarea
                            className={cx(INPUT, 'h-auto py-2')}
                            rows={3}
                            placeholder='Une compétence par ligne'
                            value={form.skills.join('\n')}
                            onChange={(e) =>
                              set('skills', e.target.value.split('\n'))
                            }
                          />
                        )}
                      </div>

                      <div className='grid gap-4 sm:col-span-2 sm:grid-cols-2'>
                        <DocumentSlot
                          kind='identity'
                          label='Carte d’identité'
                          present={Boolean(account?.cardId)}
                          onUploaded={load}
                        />
                        <DocumentSlot
                          kind='professional'
                          label='Carte professionnelle'
                          present={Boolean(account?.cardPro)}
                          onUploaded={load}
                        />
                      </div>
                    </div>
                  )
                })()}
              </Card>

              {/* Présence digitale — display only for now */}
              <Card title='Présence digitale'>
                <p className='text-sm text-muted-foreground'>
                  Le site web et les réseaux sociaux arrivent prochainement (ils
                  nécessitent une évolution du back-end).
                </p>
              </Card>
            </div>
          </div>
        </>
      )}

      {form && account && section !== 'home' && (
        <DashboardSection
          section={section}
          account={account}
          form={form}
          appointments={appointments}
          appointmentsLoading={appointmentsLoading}
          messages={messages}
          space={space}
          onDocumentUploaded={load}
          onOpenConsultation={setOpenConsultation}
        />
      )}

      {openConsultation && (
        <ConsultationPanel
          appointmentId={openConsultation}
          onClose={() => setOpenConsultation(null)}
          onChanged={refreshAfterChange}
        />
      )}
    </SpaceFrame>
  )
}

const EditControls = ({
  editing,
  saving,
  onEdit,
  onCancel,
  onSave,
}: {
  editing: boolean
  saving: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: () => void
}) =>
  editing ? (
    <div className='flex gap-2'>
      <Button
        variant='outline'
        size='sm'
        onClick={onCancel}
        disabled={saving}
        aria-label='Annuler'
      >
        <LuX /> Annuler
      </Button>
      <Button
        size='sm'
        onClick={onSave}
        disabled={saving}
        aria-label='Enregistrer'
      >
        <LuCheck /> {saving ? 'Envoi…' : 'Enregistrer'}
      </Button>
    </div>
  ) : (
    <Button variant='outline' size='sm' onClick={onEdit} aria-label='Modifier'>
      <LuPencil /> Modifier
    </Button>
  )

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
    {children}
  </span>
)

const Field = ({
  label,
  readOnly,
  value,
  note,
  children,
}: {
  label: string
  readOnly: boolean
  value: string
  note?: string
  children: React.ReactNode
}) => (
  <div>
    <Label>{label}</Label>
    {readOnly ? (
      <p className='whitespace-pre-line text-sm'>{value || '—'}</p>
    ) : (
      children
    )}
    {note && <p className='mt-1 text-xs text-muted-foreground'>{note}</p>}
  </div>
)

// The cabinet space is a full-bleed shell: no public site header or footer.
Page.getLayout = (page: React.ReactNode) => page

export default Page
