import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import { LuCheck, LuLock, LuMapPin, LuPencil, LuX } from 'react-icons/lu'

import api from '@/api'
import AccountAPI, { AccountError } from '@/api/account.api'
import BookingAPI, { ProfessionalInboxMessage } from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import { FlatCity, FlatCountry, FlatSkill } from '@/api/models/common'
import {
  CARD_LANGUAGES,
  LANGUAGE_OPTIONS,
  MAX_LANGUAGES,
  toggleLanguage,
} from '@/api/models/languages'
import { ProAccount } from '@/api/models/proAccount'
import { SocialNetwork } from '@/api/models/socialLinks'
import SpaceAPI, { AccountSpace, WeeklyHour } from '@/api/space.api'
import SuitsAPI, { SuitsApplication } from '@/api/suits.api'
import {
  ProSection,
  PRO_SECTIONS,
  hrefFor,
  sectionClosed,
  sectionLabel,
} from '@/components/EspacePro/cabinetNav'
import DashboardSection from '@/components/EspacePro/DashboardSection'
import DigitalPresence from '@/components/EspacePro/DigitalPresence'
import DocumentSlot from '@/components/EspacePro/DocumentSlot'
import { pendingPayment } from '@/components/EspacePro/paymentGate'
import PaymentRequired from '@/components/EspacePro/PaymentRequired'
import {
  ProfileForm,
  activePlanName,
  isVerificationPending,
  toProfileForm,
  toUpdatePayload,
} from '@/components/EspacePro/profileMapping'
import ProFrame from '@/components/EspacePro/ProShell'
import SkillPicker from '@/components/EspacePro/SkillPicker'
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  INPUT,
  Notice,
  Skeletons,
  cx,
} from '@/components/Lv/ui'
import IndicatifPhone from '@/components/Phone/IndicatifPhone'
import { unpaidResumeHref } from '@/components/session/audience'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import ConsultationPanel from '@/components/Space/ConsultationPanel'
import { frenchDate } from '@/components/Space/format'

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
 * Présence digitale (website + social links) has its own card and its own save:
 * a bad link must not block a change to the name or the address, and the back
 * end checks each link before it keeps it.
 */

type Section = 'apropos' | 'information' | 'languages' | 'digital' | null

const Page = () => {
  const router = useRouter()
  const { session, pending, loading: sessionLoading, signOut } = useSession()

  const [account, setAccount] = useState<ProAccount | null>(null)
  const [form, setForm] = useState<ProfileForm | null>(null)
  const [editing, setEditing] = useState<Section>(null)
  const [skillsMenuOpen, setSkillsMenuOpen] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(false)
  const [messages, setMessages] = useState<ProfessionalInboxMessage[]>([])
  /** The cabinet's Suits study meeting, if it booked one (Access Plus → Suits). */
  const [suits, setSuits] = useState<SuitsApplication | null>(null)
  const [openConsultation, setOpenConsultation] = useState<string | null>(null)

  // The profile is the home of the cabinet space, as in the design; the
  // dashboard is one of the pages after the rail's divider.
  const requestedSection =
    typeof router.query.section === 'string' ? router.query.section : 'home'
  const section: ProSection = PRO_SECTIONS.includes(
    requestedSection as ProSection,
  )
    ? (requestedSection as ProSection)
    : 'home'

  const accountType = session?.accountType?.toUpperCase() ?? ''
  const signedIn = !sessionLoading && Boolean(session) && accountType === 'PRO'
  const [space, setSpace] = useState<AccountSpace | null>(null)
  /** The weekly opening hours, for the side column. Null while loading. */
  const [hours, setHours] = useState<WeeklyHour[] | null>(null)
  const [suitsVersion, setSuitsVersion] = useState(0)

  // Another kind of account has its own place: a client's space is on the
  // site, the team's is the admin back-office. Send them there instead of
  // showing a cabinet profile that cannot load for them.
  useEffect(() => {
    if (sessionLoading || !session) return
    if (accountType === 'CLIENT') router.replace('/mon-espace')
    if (accountType === 'ADMIN') window.location.assign('/admin')
    // Unpaid Access Plus registration: never open the cabinet space.
    const unpaid = unpaidResumeHref(session)
    if (unpaid) router.replace(unpaid)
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
  /** The competence lists of every profession (the team's file), for the picker. */
  const [catalogue, setCatalogue] = useState<{
    professions: { name?: string; slug?: string; displayName: string }[]
    skills: FlatSkill[]
  }>({ professions: [], skills: [] })
  useEffect(() => {
    let cancelled = false
    api
      .getProfessions()
      .then((res) => {
        if (!cancelled) setCatalogue(res)
      })
      .catch(() => {
        // Without the list the picker lets the cabinet type its own.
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
      // Not confirmed yet: the code first, never the space.
      router.replace(pending ? '/confirmer-email' : signInHref('/espace-pro'))
    }
  }, [sessionLoading, session, pending, router])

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

  useEffect(() => {
    if (!signedIn) return
    SpaceAPI.hours()
      .then((result) => setHours(result.hours))
      .catch(() => setHours([]))
  }, [signedIn])

  const loadBookings = useCallback(() => {
    setAppointmentsLoading(true)
    return Promise.all([
      BookingAPI.professional(),
      BookingAPI.professionalMessages(),
      SuitsAPI.mine().catch(() => null),
    ])
      .then(([nextAppointments, nextMessages, nextSuits]) => {
        setAppointments(nextAppointments)
        setMessages(nextMessages)
        setSuits(nextSuits)
      })
      .catch(() => {
        setAppointments([])
        setMessages([])
        setSuits(null)
      })
      .finally(() => setAppointmentsLoading(false))
  }, [])

  useEffect(() => {
    if (signedIn) loadBookings()
  }, [signedIn, loadBookings, suitsVersion])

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
    setSkillsMenuOpen(false)
    setEditing(null)
    setSaveError('')
  }

  const save = async () => {
    if (!form || !account) return
    setSkillsMenuOpen(false)
    if (editing === 'information' && !form.sex.trim()) {
      setSaveError('Choisissez un genre : Homme ou Femme.')
      return
    }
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
          includeDigital: editing === 'digital',
          includeLanguages: editing === 'languages',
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
  // What the annuaire card may show: three competences, six on Suits.
  const featuredLimit = plan === 'plan-suits' ? 6 : 3
  const professionKey = (form?.profession ?? '').trim().toLowerCase()
  const professionSlug =
    catalogue.professions.find(
      (p) =>
        (p.slug ?? p.name ?? '').toLowerCase() === professionKey ||
        p.displayName.toLowerCase() === professionKey,
    )?.slug ??
    catalogue.professions.find(
      (p) => (p.name ?? '').toLowerCase() === professionKey,
    )?.name ??
    ''
  const professionSkills = professionSlug
    ? catalogue.skills.filter(
        (s) =>
          (s.speciality ?? '').toLowerCase() === professionSlug.toLowerCase(),
      )
    : []
  // An offer chosen but not paid: the space holds on the payment, not the profile.
  const unpaid = account ? pendingPayment(account) : null
  const waiting =
    sessionLoading ||
    !session ||
    accountType !== 'PRO' ||
    Boolean(session?.registrationPending) ||
    Boolean(unpaid)

  // Pending Access Plus / Suits payment after the account is known: leave the
  // cabinet space and resume checkout — do not show the espace chrome.
  useEffect(() => {
    if (!account || !unpaid) return
    router.replace(
      unpaidResumeHref({
        accountType: 'PRO',
        registrationPending: true,
      }) || '/paiement?plan=access-plus',
    )
  }, [account, unpaid, router])

  const avatar =
    (account as unknown as { avatar?: string | null } | null)?.avatar ?? null

  return (
    <ProFrame
      title='Espace cabinet'
      active={section}
      user={{ name: fullName || 'Mon cabinet', avatar }}
      messagesCount={messages.length || undefined}
      unpaid={Boolean(unpaid)}
      side={{
        name: fullName,
        profession: form?.profession ?? '',
        avatar,
        visits: form?.visitCount ?? 0,
        phoneClicks: form?.phoneClickCount ?? 0,
        hours,
        plan,
        planExpires: space?.subscription?.expireAt
          ? frenchDate(space.subscription.expireAt)
          : null,
        onAvatarUploaded: load,
        onHoursSaved: setHours,
        onSuitsBooked: () => setSuitsVersion((value) => value + 1),
      }}
      waiting={waiting}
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

      {unpaid && <PaymentRequired pending={unpaid} />}

      {!unpaid && form && section === 'home' && (
        <>
          <div>
            <div className='space-y-6'>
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
                  {editing === 'apropos' && saveError && (
                    <Notice tone='error'>{saveError}</Notice>
                  )}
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
                      {editing === 'information' && saveError && (
                        <div className='sm:col-span-2'>
                          <Notice tone='error'>{saveError}</Notice>
                        </div>
                      )}
                      <Field
                        label='Prénom'
                        readOnly={ro}
                        value={form.firstName}
                      >
                        <input
                          className={INPUT}
                          autoComplete='given-name'
                          placeholder='Prénom'
                          value={form.firstName}
                          onChange={(e) => set('firstName', e.target.value)}
                        />
                      </Field>
                      <Field
                        label='Nom de famille'
                        readOnly={ro}
                        value={form.lastName}
                      >
                        <input
                          className={INPUT}
                          autoComplete='family-name'
                          placeholder='Nom de famille'
                          value={form.lastName}
                          onChange={(e) => set('lastName', e.target.value)}
                        />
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
                        note='Le numéro ne s’affiche au public que dans le plan Suits.'
                      >
                        <IndicatifPhone
                          inputClassName={INPUT}
                          value={form.phone}
                          onChange={(phone) => set('phone', phone)}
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
                          <div className='space-y-2'>
                            <div className='flex flex-wrap gap-2'>
                              {form.skills.length ? (
                                [
                                  ...form.featuredSkills,
                                  ...form.skills.filter(
                                    (s) => !form.featuredSkills.includes(s),
                                  ),
                                ].map((s) => (
                                  <Badge
                                    tone={
                                      form.featuredSkills.includes(s)
                                        ? 'success'
                                        : 'muted'
                                    }
                                    key={s}
                                  >
                                    {form.featuredSkills.includes(s) && '★ '}
                                    {s}
                                  </Badge>
                                ))
                              ) : (
                                <span className='text-sm text-muted-foreground'>
                                  —
                                </span>
                              )}
                            </div>
                            {form.skills.length > 0 && (
                              <p className='text-xs text-muted-foreground'>
                                ★ = affichées sur votre carte de l’annuaire (
                                {form.featuredSkills.length} / {featuredLimit}).
                                Les autres sont visibles sur votre page.
                              </p>
                            )}
                          </div>
                        ) : (
                          <>
                            <SkillPicker
                              catalogue={professionSkills}
                              selected={form.skills}
                              featured={form.featuredSkills}
                              limit={featuredLimit}
                              menuOpen={skillsMenuOpen}
                              onMenuOpenChange={setSkillsMenuOpen}
                              onChange={({ skills, featured }) =>
                                setForm((f) =>
                                  f
                                    ? {
                                        ...f,
                                        skills,
                                        featuredSkills: featured,
                                      }
                                    : f,
                                )
                              }
                            />
                            <div className='mt-4 flex flex-wrap gap-2'>
                              <Button
                                variant='outline'
                                size='sm'
                                className='!rounded-full'
                                onClick={cancel}
                                disabled={saving}
                              >
                                <LuX /> Annuler
                              </Button>
                              <Button
                                variant='outline'
                                size='sm'
                                className='!rounded-full px-5'
                                onClick={() => {
                                  setSkillsMenuOpen(false)
                                  void save()
                                }}
                                disabled={saving}
                              >
                                <LuCheck />{' '}
                                {saving
                                  ? 'Envoi…'
                                  : 'Enregistrer les compétences'}
                              </Button>
                            </div>
                          </>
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

              <Card
                title='Langues parlées'
                action={
                  <EditControls
                    editing={editing === 'languages'}
                    saving={saving}
                    onEdit={() => setEditing('languages')}
                    onCancel={cancel}
                    onSave={save}
                  />
                }
              >
                {editing === 'languages' && saveError && (
                  <Notice tone='error'>{saveError}</Notice>
                )}
                {editing === 'languages' ? (
                  <>
                    <div
                      className='flex flex-wrap gap-2'
                      role='group'
                      aria-label='Langues parlées'
                    >
                      {LANGUAGE_OPTIONS.map((language) => {
                        const on = form.languages.includes(language)
                        return (
                          <button
                            key={language}
                            type='button'
                            aria-pressed={on}
                            onClick={() =>
                              set(
                                'languages',
                                toggleLanguage(form.languages, language),
                              )
                            }
                            className={cx(
                              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                              on
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-card text-primary-deep ring-1 ring-border hover:bg-primary-soft',
                            )}
                          >
                            {language}
                          </button>
                        )
                      })}
                    </div>
                    <p className='mt-3 text-xs text-muted-foreground'>
                      Jusqu’à {MAX_LANGUAGES} langues. Les {CARD_LANGUAGES}{' '}
                      premières s’affichent sur votre carte dans l’annuaire. Les
                      autres apparaissent sur votre page.
                    </p>
                  </>
                ) : form.languages.length ? (
                  <div className='flex flex-wrap gap-2'>
                    {form.languages.map((language) => (
                      <span
                        key={language}
                        className='rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary-deep'
                      >
                        {language}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className='text-sm text-muted-foreground'>
                    Aucune langue indiquée. Ajoutez celles que vous parlez : les{' '}
                    {CARD_LANGUAGES} premières apparaissent sur votre carte, les
                    autres sur votre page.
                  </p>
                )}
              </Card>

              <Card
                title='Présence digitale'
                action={
                  <EditControls
                    editing={editing === 'digital'}
                    saving={saving}
                    onEdit={() => setEditing('digital')}
                    onCancel={cancel}
                    onSave={save}
                  />
                }
              >
                {editing === 'digital' && saveError && (
                  <Notice tone='error'>{saveError}</Notice>
                )}
                <DigitalPresence
                  website={form.website}
                  socialLinks={form.socialLinks}
                  readOnly={editing !== 'digital'}
                  socialLocked={plan !== 'plan-oustad' && plan !== 'plan-suits'}
                  onWebsite={(value) => set('website', value)}
                  onLink={(network: SocialNetwork, value: string) =>
                    set('socialLinks', {
                      ...form.socialLinks,
                      [network]: value,
                    })
                  }
                />
              </Card>
            </div>
          </div>
        </>
      )}

      {!unpaid &&
        form &&
        account &&
        section !== 'home' &&
        (sectionClosed(plan, section) ? (
          <Card>
            <div className='flex items-start gap-4'>
              <span className='grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary [&_svg]:size-6'>
                <LuLock />
              </span>
              <div>
                <h2 className='text-lg font-semibold text-primary-deep'>
                  La fonctionnalité {sectionLabel(section)} n’est pas disponible
                  sur ce plan
                </h2>
                <p className='mt-1 text-sm text-muted-foreground'>
                  Avec Access, vous avez l’accueil, les messages, les documents,
                  les articles et l’aide. {sectionLabel(section)} s’ouvre avec
                  Access Plus.
                </p>
                <div className='mt-4'>
                  <ButtonLink href={hrefFor('plans')}>
                    Upgradez votre plan maintenant
                  </ButtonLink>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <DashboardSection
            section={section}
            account={account}
            form={form}
            appointments={appointments}
            appointmentsLoading={appointmentsLoading}
            messages={messages}
            space={space}
            suits={suits}
            onDocumentUploaded={load}
            onOpenConsultation={setOpenConsultation}
            suitsVersion={suitsVersion}
            onMessagesChanged={loadBookings}
          />
        ))}

      {openConsultation && (
        <ConsultationPanel
          appointmentId={openConsultation}
          onClose={() => setOpenConsultation(null)}
          onChanged={refreshAfterChange}
        />
      )}
    </ProFrame>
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
        className='!rounded-full'
        onClick={onCancel}
        disabled={saving}
        aria-label='Annuler'
      >
        <LuX /> Annuler
      </Button>
      <Button
        size='sm'
        className='!rounded-full px-5'
        onClick={onSave}
        disabled={saving}
        aria-label='Enregistrer'
      >
        <LuCheck /> {saving ? 'Envoi…' : 'Enregistrer'}
      </Button>
    </div>
  ) : (
    <button
      type='button'
      onClick={onEdit}
      aria-label='Modifier'
      title='Modifier'
      className='grid size-9 place-items-center rounded-full bg-[#d9d9d9] text-[#2c1799] hover:bg-[#cfcfcf]'
    >
      <LuPencil className='size-4' />
    </button>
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
