import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import {
  LuAlertTriangle,
  LuBriefcase,
  LuCheck,
  LuHome,
  LuLogOut,
  LuMapPin,
  LuPencil,
  LuX,
} from 'react-icons/lu'

import api from '@/api'
import AccountAPI, { AccountError } from '@/api/account.api'
import BookingAPI, { ProfessionalInboxMessage } from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ProAccount } from '@/api/models/proAccount'
import SpaceAPI, { AccountSpace } from '@/api/space.api'
import DashboardSection from '@/components/EspacePro/DashboardSection'
import DocumentSlot from '@/components/EspacePro/DocumentSlot'
import {
  ProfileForm,
  activePlanName,
  isVerificationPending,
  toProfileForm,
  toUpdatePayload,
} from '@/components/EspacePro/profileMapping'
import Sidebar, { ProSection } from '@/components/EspacePro/Sidebar'
import WeeklyHoursCard from '@/components/EspacePro/WeeklyHoursCard'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import { frenchDate } from '@/components/Space/format'

/*
 * Espace professionnel — the pro's own profile.
 *
 * Ported from the "Qanoune Dashboard" mockup. Reads and edits the signed-in
 * professional's own account through /api/account, which fixes the account id
 * from the session so a pro can only touch their own record.
 *
 * Each card edits in place behind its pencil. Every save sends the whole
 * account, because the update contract requires the always-present fields
 * (name, sex, activation) on every call — so one form state backs all the cards
 * and a section save flushes the lot.
 *
 * Deliberately not wired yet, and marked as such in the UI rather than faked:
 *  - document and photo uploads (need multipart through the proxy);
 *  - Présence digitale (website + social links need new coordinate types on the
 *    back end — see the onboarding/profile specs);
 *  - the weekly hours (not part of the account payload).
 */

const PLANS = [
  { name: 'plan-marhaba', label: 'Access' },
  { name: 'plan-oustad', label: 'Access Plus' },
  { name: 'plan-suits', label: 'Access Suits' },
]

const PRO_SECTIONS: ProSection[] = [
  'home',
  'notifications',
  'messages',
  'agenda',
  'documents',
  'billing',
  'articles',
  'statistics',
  'certifications',
  'site',
  'help',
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

  useEffect(() => {
    if (!signedIn) return
    setAppointmentsLoading(true)
    Promise.all([BookingAPI.professional(), BookingAPI.professionalMessages()])
      .then(([nextAppointments, nextMessages]) => {
        setAppointments(nextAppointments)
        setMessages(nextMessages)
      })
      .catch(() => {
        setAppointments([])
        setMessages([])
      })
      .finally(() => setAppointmentsLoading(false))
  }, [signedIn])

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

  return (
    <>
      <Head>
        <title>Mon profil | Espace professionnel Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='ep_shell'>
        <Sidebar active={section} />

        <div className='ep_main'>
          <header className='ep_topbar'>
            <img
              className='ep_topbar_logo'
              src='/img/logo_qa.svg'
              alt='Qanoune'
            />
            <div className='ep_topbar_user'>
              <Link href='/'>
                <a className='ep_topbar_link'>
                  <LuHome aria-hidden='true' /> Retour au site
                </a>
              </Link>
              <span className='ep_avatar_sm' aria-hidden='true'>
                {(
                  form?.firstName?.[0] ??
                  session?.firstName?.[0] ??
                  '?'
                ).toUpperCase()}
              </span>
              <span className='ep_topbar_name'>{fullName}</span>
              <button
                type='button'
                className='ep_topbar_logout'
                onClick={async () => {
                  await signOut()
                  router.replace('/')
                }}
              >
                <LuLogOut aria-hidden='true' /> Déconnexion
              </button>
            </div>
          </header>

          {loadError && (
            <p className='ep_alert is_error'>
              <LuAlertTriangle /> {loadError}
            </p>
          )}

          {account && isVerificationPending(account) && (
            <p className='ep_alert is_pending'>
              <LuAlertTriangle /> Votre compte Access Suits est en attente de
              vérification. Vous pouvez compléter votre profil ; il apparaîtra
              dans l&apos;annuaire une fois vos pièces validées par notre
              équipe.
            </p>
          )}

          {!form && !loadError && <p className='ep_loading'>Chargement…</p>}

          {form && section === 'home' && (
            <div className='ep_grid'>
              {/* ---- left column: identity card ---- */}
              <aside className='ep_col_side'>
                <div className='ep_card ep_id'>
                  <span className='ep_id_photo' aria-hidden='true'>
                    {(form.firstName[0] ?? '?').toUpperCase()}
                    {(form.lastName[0] ?? '').toUpperCase()}
                  </span>
                  <h1 className='ep_id_name'>{fullName || '—'}</h1>
                  <p className='ep_id_role'>
                    {form.profession || 'Professionnel'}
                  </p>

                  <div className='ep_counters'>
                    <div className='ep_counter'>
                      <strong>{form.visitCount}</strong>
                      <span>visites</span>
                    </div>
                    <div className='ep_counter'>
                      <strong>{form.phoneClickCount}</strong>
                      <span>clics téléphone</span>
                    </div>
                  </div>
                </div>

                <WeeklyHoursCard />

                <div className='ep_card ep_plans'>
                  <h2>Plan d’abonnement</h2>
                  {PLANS.map((p) => {
                    const active = plan === p.name
                    return (
                      <div
                        key={p.name}
                        className={`ep_plan${active ? ' is_active' : ''}`}
                      >
                        <span>{p.label}</span>
                        {active && <span className='ep_plan_tag'>Actuel</span>}
                      </div>
                    )
                  })}
                  {space?.subscription?.expireAt && (
                    <p className='ep_soon_note'>
                      {space.subscription.planDisplayName} · valable jusqu’au{' '}
                      {frenchDate(space.subscription.expireAt)}.
                    </p>
                  )}
                  <a
                    className='ep_plan_contact'
                    href='mailto:contact@qanoune.com?subject=Changer%20de%20formule'
                  >
                    Changer de formule →
                  </a>
                </div>
              </aside>

              {/* ---- right column: the editable cards ---- */}
              <div className='ep_col_main'>
                {saveError && (
                  <p className='ep_alert is_error'>
                    <LuAlertTriangle /> {saveError}
                  </p>
                )}

                {/* À propos */}
                <section className='ep_card'>
                  <div className='ep_card_head'>
                    <h2>À propos</h2>
                    <EditControls
                      editing={editing === 'apropos'}
                      saving={saving}
                      onEdit={() => setEditing('apropos')}
                      onCancel={cancel}
                      onSave={save}
                    />
                  </div>

                  <label className='ep_label'>Profession</label>
                  {editing === 'apropos' ? (
                    <input
                      className='ep_input'
                      value={form.profession}
                      onChange={(e) => set('profession', e.target.value)}
                    />
                  ) : (
                    <p className='ep_readonly'>{form.profession || '—'}</p>
                  )}

                  <label className='ep_label'>Présentation</label>
                  {editing === 'apropos' ? (
                    <textarea
                      className='ep_input ep_textarea'
                      rows={5}
                      value={form.description}
                      onChange={(e) => set('description', e.target.value)}
                    />
                  ) : (
                    <p className='ep_readonly'>{form.description || '—'}</p>
                  )}
                </section>

                {/* Information */}
                <section className='ep_card'>
                  <div className='ep_card_head'>
                    <h2>Information</h2>
                    <EditControls
                      editing={editing === 'information'}
                      saving={saving}
                      onEdit={() => setEditing('information')}
                      onCancel={cancel}
                      onSave={save}
                    />
                  </div>

                  {(() => {
                    const ro = editing !== 'information'
                    return (
                      <div className='ep_info_grid'>
                        <Field
                          label='Nom & prénom'
                          readOnly={ro}
                          value={fullName}
                        >
                          <div className='ep_two'>
                            <input
                              className='ep_input'
                              placeholder='Prénom'
                              value={form.firstName}
                              onChange={(e) => set('firstName', e.target.value)}
                            />
                            <input
                              className='ep_input'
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
                            className='ep_input'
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
                            className='ep_input'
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
                            className='ep_input'
                            type='email'
                            value={form.email}
                            onChange={(e) => set('email', e.target.value)}
                          />
                        </Field>

                        <div className='ep_info_wide'>
                          <label className='ep_label'>Adresse</label>
                          {ro ? (
                            <p className='ep_readonly'>
                              <LuMapPin />{' '}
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
                            <>
                              <input
                                className='ep_input'
                                placeholder='Ex : rue du bon coeur'
                                value={form.address.street}
                                disabled={form.remote}
                                onChange={(e) =>
                                  setAddress('street', e.target.value)
                                }
                              />
                              <div className='ep_three'>
                                <input
                                  className='ep_input'
                                  placeholder='Code postal'
                                  value={form.address.zipcode}
                                  disabled={form.remote}
                                  onChange={(e) =>
                                    setAddress('zipcode', e.target.value)
                                  }
                                />
                                {countryOptions.length > 0 ? (
                                  <select
                                    className='ep_input'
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
                                    className='ep_input'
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
                                    className='ep_input'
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
                                    className='ep_input'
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
                                      <option
                                        key={c.slug}
                                        value={c.displayName}
                                      >
                                        {c.displayName}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <input
                                    className='ep_input'
                                    placeholder='Ville'
                                    value={form.address.city}
                                    disabled={form.remote}
                                    onChange={(e) =>
                                      setAddress('city', e.target.value)
                                    }
                                  />
                                )}
                              </div>
                              <label className='ep_check'>
                                <input
                                  type='checkbox'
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
                            </>
                          )}
                        </div>

                        <div className='ep_info_wide'>
                          <label className='ep_label'>Compétences</label>
                          {ro ? (
                            <div className='ep_tags'>
                              {form.skills.length ? (
                                form.skills.map((s) => (
                                  <span className='ep_tag' key={s}>
                                    {s}
                                  </span>
                                ))
                              ) : (
                                <span className='ep_muted'>—</span>
                              )}
                            </div>
                          ) : (
                            <textarea
                              className='ep_input ep_textarea'
                              rows={2}
                              placeholder='Une compétence par ligne'
                              value={form.skills.join('\n')}
                              onChange={(e) =>
                                set('skills', e.target.value.split('\n'))
                              }
                            />
                          )}
                        </div>

                        <div className='ep_info_wide ep_docs'>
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
                </section>

                {/* Présence digitale — display only for now */}
                <section className='ep_card'>
                  <div className='ep_card_head'>
                    <h2>Présence digitale</h2>
                  </div>
                  <p className='ep_soon_note'>
                    <LuBriefcase /> Le site web et les réseaux sociaux arrivent
                    prochainement (ils nécessitent une évolution du back-end).
                  </p>
                </section>
              </div>
            </div>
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
            />
          )}
        </div>
      </div>
    </>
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
    <div className='ep_edit_actions'>
      <button
        type='button'
        className='ep_icon_btn'
        onClick={onCancel}
        disabled={saving}
        aria-label='Annuler'
      >
        <LuX />
      </button>
      <button
        type='button'
        className='ep_icon_btn is_primary'
        onClick={onSave}
        disabled={saving}
        aria-label='Enregistrer'
      >
        <LuCheck />
      </button>
    </div>
  ) : (
    <button
      type='button'
      className='ep_icon_btn'
      onClick={onEdit}
      aria-label='Modifier'
    >
      <LuPencil />
    </button>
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
  <div className='ep_field'>
    <label className='ep_label'>{label}</label>
    {readOnly ? <p className='ep_readonly'>{value || '—'}</p> : children}
    {note && <p className='ep_note'>{note}</p>}
  </div>
)

// The dashboard is a full-bleed shell: no public site header or footer.
Page.getLayout = (page: React.ReactNode) => page

export default Page
