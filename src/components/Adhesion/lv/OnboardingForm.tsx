import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LuArrowLeft,
  LuArrowRight,
  LuCheck,
  LuCheckCircle2,
  LuMailCheck,
} from 'react-icons/lu'

import api from '@/api'
import AccountAPI, { AccountError } from '@/api/account.api'
import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'
import { Product } from '@/api/models/product'
import { planPriceDisplay } from '@/api/planPricing'
import SuitsAPI, { SuitsError } from '@/api/suits.api'
import { PLAN_CONTENT, PLAN_ORDER } from '@/components/Adhesion/plans'
import { CheckoutBody } from '@/components/Checkout/lv/ProCheckoutLv'
import { cx } from '@/components/Lv/ui'
import { useSession } from '@/components/session/SessionProvider'

import { ConsentCgu, consentValide, consentVide, ConsentState } from './consent'
import { indicatifDe, phoneForServer, TelephoneField } from './contactFields'
import RdvSuits, {
  rdvAnswers,
  RdvSuitsState,
  rdvSuitsValide,
  rdvSuitsVide,
} from './RdvSuits'
import { Button, Checkbox, Input, Label, SELECT_CLASS } from './ui'

type Props = {
  plans: Product[]
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  /** Every competence of every profession, for the Suits meeting form. */
  skills?: FlatSkill[]
  /** The plan named in the address, if any (a catalogue slug). */
  planInitial?: string | null
  /** A plan chosen by a button elsewhere on the page. */
  requestedPlan?: { slug: string; n: number } | null
  sectionClassName?: string
}

type Step = 'account' | 'rdv' | 'code' | 'plan' | 'done'

const ACCESS = 'plan-marhaba'
const ACCESS_PLUS = 'plan-oustad'
const SUITS = 'plan-suits'

const RESEND_SECONDS = 60
const POLL_MS = 4000

const passwordIssue = (password: string): string | null => {
  if (password.length < 8) return 'Au moins 8 caractères'
  if (!/[a-zA-Z]/.test(password)) return 'Au moins une lettre'
  if (!/[0-9]/.test(password)) return 'Au moins un chiffre'
  return null
}

/** A country as the list writes it ("Algérie"), reduced to what can be compared. */
const plain = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

const isFrance = (country: string): boolean => plain(country) === 'france'

const OnboardingForm = ({
  plans,
  countries,
  cities,
  professions,
  skills = [],
  planInitial,
  requestedPlan,
  sectionClassName = 'w-full',
}: Props) => {
  const router = useRouter()
  const {
    session,
    pending,
    loading: sessionLoading,
    signIn,
    refresh,
  } = useSession()

  const orderedPlans = useMemo(
    () =>
      PLAN_ORDER.map((slug) => plans.find((plan) => plan.slug === slug)).filter(
        (plan): plan is Product => Boolean(plan),
      ),
    [plans],
  )

  const [planSlug, setPlanSlug] = useState<string>(
    planInitial && PLAN_ORDER.includes(planInitial as never)
      ? planInitial
      : ACCESS,
  )
  const [step, setStep] = useState<Step>('account')
  const [registration, setRegistration] = useState<{
    email: string
    planSlug: string
  } | null>(null)

  // A plan button elsewhere on the page chooses the plan here, until the account
  // exists (after that the plan is the one the account was made for).
  useEffect(() => {
    if (!requestedPlan || step !== 'account') return
    setPlanSlug(requestedPlan.slug)
    // A cabinet already signed in has its account: it continues from the step
    // after the form for the plan it picked.
    if (session?.accountType?.toUpperCase() === 'PRO') {
      setCompte((current) => ({ ...current, email: session.email ?? '' }))
      if (requestedPlan.slug === ACCESS) {
        router.push('/espace-pro')
      } else if (requestedPlan.slug === ACCESS_PLUS) {
        setStep('plan')
      } else {
        AccountAPI.isEmailConfirmed()
          .then(setConfirmed)
          .catch(() => undefined)
        SuitsAPI.mine()
          .then((application) => setStep(application ? 'done' : 'rdv'))
          .catch(() => setStep('rdv'))
      }
    }
    // Only a new request matters, not the step the form is on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedPlan])
  const [compte, setCompte] = useState({
    cabinet: '',
    prenom: '',
    nom: '',
    email: '',
    password: '',
    confirm: '',
    profession: professions[0]?.slug ?? '',
    pays:
      countries.find((country) => plain(country.slug) === 'algerie')?.slug ??
      '',
    ville: '',
    indicatif: '+213',
    telephone: '',
    aideJuridictionnelle: false,
  })
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {},
  )
  const markTouched = (key: string) =>
    setTouchedFields((current) =>
      current[key] ? current : { ...current, [key]: true },
    )
  const [consent, setConsent] = useState<ConsentState>(consentVide)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [rdv, setRdv] = useState<RdvSuitsState>(rdvSuitsVide)
  // True once a Suits request went in from this form: the cabinet has no account
  // to enter yet, so the end screen says what happens instead of linking to one.
  const [applicant, setApplicant] = useState(false)
  const [slots, setSlots] = useState<string[]>([])
  const [slotsState, setSlotsState] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  )

  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [codeBusy, setCodeBusy] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [resendIn, setResendIn] = useState(RESEND_SECONDS)
  const [resendNote, setResendNote] = useState('')

  const plan = orderedPlans.find((entry) => entry.slug === planSlug)
  const avecRdv = planSlug === SUITS
  const professionName =
    professions.find((entry) => entry.slug === compte.profession)
      ?.displayName ?? 'Avocat'

  const etapes = avecRdv
    ? ['Compte', 'Rendez-vous', 'Mise en ligne']
    : ['Compte', 'Validation', 'Plan', 'Mise en ligne']
  const etapeAffichee = useMemo(() => {
    const order: Step[] = avecRdv
      ? ['account', 'rdv', 'done']
      : ['account', 'code', 'plan', 'done']
    return Math.max(0, order.indexOf(step))
  }, [avecRdv, step])

  // The team's slots are only needed when a Suits request is under way.
  useEffect(() => {
    if (!avecRdv) return
    let cancelled = false
    setSlotsState('loading')
    // A cabinet that is signed in asks as itself; a new one reads the public slots.
    const read = session ? SuitsAPI.slots() : api.getSuitsSlots()
    read
      .then((list) => {
        if (cancelled) return
        setSlots(list)
        setSlotsState('ready')
      })
      .catch(() => {
        if (!cancelled) setSlotsState('failed')
      })
    return () => {
      cancelled = true
    }
  }, [avecRdv, step, session])

  // Someone already signed in as a cabinet who comes back for the next step of
  // the plan they chose (paying, or the Suits request) is taken to it.
  useEffect(() => {
    if (sessionLoading || step !== 'account') return
    if (pending?.accountType?.toUpperCase() === 'PRO') {
      const pendingPlan = pending.registrationPending ? ACCESS_PLUS : ACCESS
      setPlanSlug(pendingPlan)
      setRegistration({
        email: pending.email.trim().toLowerCase(),
        planSlug: pendingPlan,
      })
      setCompte((current) => ({ ...current, email: pending.email }))
      setStep('code')
      return
    }
    if (session?.accountType?.toUpperCase() !== 'PRO') return
    if (session.registrationPending) {
      setPlanSlug(ACCESS_PLUS)
      setCompte((current) => ({ ...current, email: session.email }))
      setConfirmed(true)
      setStep('plan')
      return
    }
    if (planSlug === ACCESS_PLUS && planInitial === ACCESS_PLUS) {
      setCompte((current) => ({ ...current, email: session.email ?? '' }))
      setStep('plan')
    } else if (planSlug === SUITS && planInitial === SUITS) {
      setCompte((current) => ({ ...current, email: session.email ?? '' }))
      // Whether the address is confirmed is asked, not assumed: the code step is
      // skipped only for a cabinet that really has confirmed it.
      AccountAPI.isEmailConfirmed()
        .then(setConfirmed)
        .catch(() => undefined)
      SuitsAPI.mine()
        .then((application) => setStep(application ? 'done' : 'rdv'))
        .catch(() => setStep('rdv'))
    }
    // Read once, when the session is known: moving between steps must not read
    // it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionLoading, session, pending])

  const countryCities = useMemo(
    () => cities.filter((city) => city.country === compte.pays),
    [cities, compte.pays],
  )

  const passwordProblem = passwordIssue(compte.password)
  const mismatch = compte.password !== compte.confirm
  const compteValide =
    compte.prenom.trim() &&
    compte.nom.trim() &&
    /\S+@\S+\.\S+/.test(compte.email) &&
    !passwordProblem &&
    Boolean(compte.confirm) &&
    !mismatch &&
    compte.profession &&
    compte.pays &&
    compte.ville.trim() &&
    consentValide(consent, true)

  /*
   * « Créer mon compte » stays enabled. Empty required fields share the same
   * « … est obligatoire » pattern; password length/policy and confirm mismatch
   * keep their rule-specific messages. Submit is blocked until valid.
   */
  const [attempted, setAttempted] = useState(false)
  const fieldMessages: Record<string, string | null> = {
    prenom: !compte.prenom.trim() ? 'Le prénom est obligatoire' : null,
    nom: !compte.nom.trim() ? 'Le nom est obligatoire' : null,
    email: !compte.email.trim()
      ? 'L’e-mail est obligatoire'
      : !/\S+@\S+\.\S+/.test(compte.email)
        ? 'Indiquez un e-mail professionnel valide'
        : null,
    profession: !compte.profession ? 'La profession est obligatoire' : null,
    password: !compte.password
      ? 'Le mot de passe est obligatoire'
      : passwordProblem,
    confirm: !compte.confirm
      ? 'La confirmation du mot de passe est obligatoire'
      : mismatch
        ? 'Les mots de passe ne correspondent pas'
        : null,
    pays: !compte.pays ? 'Le pays est obligatoire' : null,
    ville: !compte.ville.trim() ? 'La ville est obligatoire' : null,
    consent: !consentValide(consent, true)
      ? 'Les cases d’acceptation sont obligatoires'
      : null,
  }
  const showFieldError = (key: string): string | null => {
    const message = fieldMessages[key]
    if (!message) return null
    if (key === 'password' && compte.password.length > 0) return message
    if (key === 'confirm' && compte.confirm.length > 0) return message
    if (attempted || touchedFields[key]) return message
    return null
  }
  const missing = (Object.entries(fieldMessages) as [string, string | null][])
    .filter(([, message]) => Boolean(message))
    .map(([key, message]) => ({ key, label: message as string }))
  const showMissing = attempted && step === 'account' && missing.length > 0
  const bad = (key: string) => Boolean(showFieldError(key))
  const RED = { borderColor: '#dc2626', boxShadow: '0 0 0 1px #dc2626' }
  const redIf = (key: string) => (bad(key) ? RED : undefined)
  const FieldError = ({ field }: { field: string }) => {
    const message = showFieldError(field)
    if (!message) return null
    return (
      <p className='mt-1 text-xs text-destructive' role='alert'>
        {message}
      </p>
    )
  }

  /* ----------------------------------------------------------- the code step */

  const toSpace = useCallback(() => {
    router.push('/espace-pro')
  }, [router])

  // Past the code: nothing more for Access, a payment for Access Plus, the request
  // itself for Suits. Payment APIs refuse an unconfirmed address, so Access Plus
  // waits for a real (confirmed) session — never an endless « Un instant… ».
  const afterCode = useCallback(async () => {
    if (planSlug === ACCESS) {
      toSpace()
      return
    }
    const fresh = await refresh()
    if (!fresh || fresh.accountType?.toUpperCase() !== 'PRO') {
      setError(
        'Confirmez votre adresse e-mail avec le code reçu pour passer au paiement.',
      )
      return
    }
    setError('')
    setStep('plan')
  }, [planSlug, toSpace, refresh])

  useEffect(() => {
    if (step !== 'code' || confirmed) return undefined
    let cancelled = false
    const check = () =>
      AccountAPI.isEmailConfirmed()
        .then((ok) => {
          if (!cancelled && ok) setConfirmed(true)
        })
        .catch(() => undefined)
    const timer = window.setInterval(check, POLL_MS)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [step, confirmed])

  // Once the address is confirmed (code typed here, or the link opened anywhere)
  // the person moves on by themselves.
  useEffect(() => {
    if (step !== 'code' || !confirmed) return undefined
    const timer = window.setTimeout(afterCode, 900)
    return () => window.clearTimeout(timer)
  }, [step, confirmed, afterCode])

  useEffect(() => {
    if (step !== 'code' || resendIn <= 0) return undefined
    const timer = window.setTimeout(() => setResendIn(resendIn - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [step, resendIn])

  const submitCode = async (digits: string) => {
    if (codeBusy || digits.length !== 6) return
    setCodeBusy(true)
    setCodeError('')
    try {
      await AccountAPI.verifyEmailCode(digits)
      setConfirmed(true)
      // Cookie still said « pending » until /api/session/me runs again.
      await refresh()
    } catch (caught) {
      setCodeError(
        caught instanceof AccountError
          ? caught.message
          : 'Ce code n’a pas pu être vérifié.',
      )
    }
    setCodeBusy(false)
  }

  const resend = async () => {
    if (resendIn > 0) return
    setResendNote('')
    try {
      await AccountAPI.sendEmailConfirmation()
      setResendNote('Un nouveau code vient d’être envoyé.')
      setResendIn(RESEND_SECONDS)
    } catch (caught) {
      setResendNote(
        caught instanceof AccountError
          ? caught.message
          : 'Le message n’a pas pu être renvoyé.',
      )
    }
  }

  /* ------------------------------------------------------------- the actions */

  const createAccount = async () => {
    setError('')
    // A new cabinet asking for Suits gets no account yet: the form goes on to the
    // meeting and is sent as one request (see bookMeeting).
    if (avecRdv) {
      setStep('rdv')
      return
    }
    const email = compte.email.trim()
    setSaving(true)
    try {
      await api.registerCabinet({
        firstName: compte.prenom.trim(),
        lastName: compte.nom.trim(),
        cabinetName: compte.cabinet.trim() || undefined,
        email,
        password: compte.password,
        profession: compte.profession,
        phoneNumber: phoneForServer(compte.indicatif, compte.telephone),
        country: compte.pays,
        city: compte.ville.trim(),
        acceptsLegalAid:
          isFrance(compte.pays) &&
          compte.profession === 'avocat' &&
          compte.aideJuridictionnelle,
        consent: consentValide(consent, true),
        intendedPlan: planSlug === ACCESS_PLUS ? ACCESS_PLUS : ACCESS,
      })
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Votre compte n’a pas pu être créé.',
      )
      setSaving(false)
      return
    }

    try {
      await signIn(email, compte.password)
    } catch {
      setError(
        'Votre compte est créé, mais la connexion automatique a échoué. Connectez-vous avec votre e-mail et votre mot de passe.',
      )
      setSaving(false)
      return
    }
    setSaving(false)
    setRegistration({ email: email.toLowerCase(), planSlug })
    setConfirmed(false)
    setCode('')
    setCodeError('')
    setResendIn(RESEND_SECONDS)
    setStep(avecRdv ? 'rdv' : 'code')
  }

  const bookMeeting = async () => {
    setError('')
    setSaving(true)
    try {
      if (session) {
        // An existing cabinet asking for Suits from its own account.
        await SuitsAPI.book({
          meetingAt: rdv.meetingAt,
          answers: rdvAnswers(rdv),
        })
      } else {
        await api.submitSuitsRequest({
          firstName: compte.prenom.trim(),
          lastName: compte.nom.trim(),
          cabinetName: compte.cabinet.trim() || undefined,
          email: compte.email.trim(),
          password: compte.password,
          profession: compte.profession,
          phoneNumber: phoneForServer(compte.indicatif, compte.telephone),
          country: compte.pays,
          city: compte.ville.trim(),
          acceptsLegalAid:
            isFrance(compte.pays) &&
            compte.profession === 'avocat' &&
            compte.aideJuridictionnelle,
          consent: consentValide(consent, true),
          meetingAt: rdv.meetingAt,
          answers: rdvAnswers(rdv),
          skills: rdvAnswers(rdv).skills as string[],
        })
        setApplicant(true)
      }
      setStep('done')
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Le rendez-vous n’a pas pu être réservé.',
      )
      // A slot taken in the meantime: show the fresh list.
      if (
        (caught instanceof SuitsError && caught.status === 409) ||
        (caught instanceof Error && /créneau/i.test(caught.message))
      ) {
        setRdv((current) => ({ ...current, meetingAt: '' }))
        const fresh = session ? SuitsAPI.slots() : api.getSuitsSlots()
        fresh.then(setSlots).catch(() => undefined)
      }
    }
    setSaving(false)
  }

  const goBack = () => {
    setError('')
    if (step === 'code') setStep('account')
    if (step === 'plan') setStep('code')
    if (step === 'rdv') setStep('account')
  }

  // A new cabinet can go back from the meeting to its details; one that is
  // signed in has no earlier step.
  const backDisabled =
    step === 'account' ||
    (step === 'rdv' && Boolean(session)) ||
    step === 'done' ||
    (step === 'code' && (!registration || confirmed || codeBusy))

  // Account step: button stays clickable; invalid click shows field errors.
  const primaryDisabled =
    saving ||
    (step === 'rdv' && !rdvSuitsValide(rdv)) ||
    (step === 'code' && !confirmed)

  const primaryAction = () => {
    if (step === 'account') {
      if (registration?.email === compte.email.trim().toLowerCase()) {
        setPlanSlug(registration.planSlug)
        setStep('code')
        return
      }
      setAttempted(true)
      if (!compteValide) return
      createAccount()
      return
    }
    if (step === 'rdv') bookMeeting()
    else if (step === 'code') afterCode()
  }

  const primaryLabel =
    step === 'account'
      ? avecRdv
        ? 'Continuer'
        : 'Créer mon compte'
      : step === 'rdv'
        ? 'Envoyer ma demande'
        : step === 'code'
          ? 'Continuer'
          : 'Continuer'

  /* ------------------------------------------------------------------ markup */

  return (
    <section className={sectionClassName}>
      <div className='qanoune-form rounded-lg border border-border bg-card p-6 text-card-foreground md:p-8'>
        <ol
          aria-label='Étapes de l’inscription'
          className={cx(
            'grid grid-cols-2 gap-3 border-b border-border pb-5',
            avecRdv ? 'sm:grid-cols-3' : 'sm:grid-cols-4',
          )}
        >
          {etapes.map((etape, index) => (
            <li key={etape} className='flex items-center gap-2.5'>
              <span
                className={cx(
                  'grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold',
                  index < etapeAffichee
                    ? 'bg-primary text-primary-foreground'
                    : index === etapeAffichee
                      ? 'bg-yellow text-primary-deep'
                      : 'bg-secondary text-muted-foreground',
                )}
              >
                {index < etapeAffichee ? (
                  <LuCheck className='size-4' />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cx(
                  'text-sm',
                  index <= etapeAffichee
                    ? 'font-medium text-primary-deep'
                    : 'text-muted-foreground',
                )}
              >
                {etape}
              </span>
            </li>
          ))}
        </ol>

        <div className='mt-6'>
          {step === 'account' && (
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='sm:col-span-2'>
                <Label htmlFor='cabinet'>
                  Nom du cabinet{' '}
                  <span className='font-normal text-muted-foreground'>
                    (facultatif)
                  </span>
                </Label>
                <Input
                  id='cabinet'
                  className='mt-1.5'
                  value={compte.cabinet}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, cabinet: event.target.value }))
                  }
                  placeholder='Cabinet Benali & Associés'
                />
              </div>
              <div>
                <Label htmlFor='prenom'>Prénom du responsable</Label>
                <Input
                  id='prenom'
                  className='mt-1.5'
                  autoComplete='given-name'
                  style={redIf('prenom')}
                  value={compte.prenom}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, prenom: event.target.value }))
                  }
                  onBlur={() => markTouched('prenom')}
                  placeholder='Yasmine'
                />
                <FieldError field='prenom' />
              </div>
              <div>
                <Label htmlFor='nom'>Nom du responsable</Label>
                <Input
                  id='nom'
                  className='mt-1.5'
                  autoComplete='family-name'
                  style={redIf('nom')}
                  value={compte.nom}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, nom: event.target.value }))
                  }
                  onBlur={() => markTouched('nom')}
                  placeholder='Benali'
                />
                <FieldError field='nom' />
              </div>
              <div>
                <Label htmlFor='email'>E-mail professionnel</Label>
                <Input
                  id='email'
                  type='email'
                  autoComplete='email'
                  placeholder='E-mail professionnel'
                  className='mt-1.5'
                  style={redIf('email')}
                  value={compte.email}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, email: event.target.value }))
                  }
                  onBlur={() => markTouched('email')}
                />
                <FieldError field='email' />
              </div>
              <div>
                <Label htmlFor='profession'>Profession</Label>
                <select
                  id='profession'
                  className={cx(SELECT_CLASS, 'mt-1.5')}
                  style={redIf('profession')}
                  value={compte.profession}
                  onBlur={() => markTouched('profession')}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, profession: event.target.value }))
                  }
                >
                  {professions.map((entry) => (
                    <option key={entry.slug} value={entry.slug}>
                      {entry.displayName}
                    </option>
                  ))}
                </select>
                <FieldError field='profession' />
              </div>
              <div>
                <Label htmlFor='password'>Mot de passe</Label>
                <Input
                  id='password'
                  type='password'
                  autoComplete='new-password'
                  placeholder='Au moins 8 caractères'
                  className='mt-1.5'
                  style={redIf('password')}
                  value={compte.password}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, password: event.target.value }))
                  }
                  onBlur={() => markTouched('password')}
                />
                <FieldError field='password' />
              </div>
              <div>
                <Label htmlFor='confirm'>Confirmer le mot de passe</Label>
                <Input
                  id='confirm'
                  type='password'
                  autoComplete='new-password'
                  className='mt-1.5'
                  style={redIf('confirm')}
                  value={compte.confirm}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, confirm: event.target.value }))
                  }
                  onBlur={() => markTouched('confirm')}
                />
                <FieldError field='confirm' />
              </div>
              <div className='sm:col-span-2'>
                <Label htmlFor='plan-souhaite'>
                  Plan d&apos;adhésion souhaité
                </Label>
                <select
                  id='plan-souhaite'
                  className={cx(SELECT_CLASS, 'mt-1.5')}
                  value={planSlug}
                  onChange={(event) => setPlanSlug(event.target.value)}
                >
                  {orderedPlans.map((entry) => (
                    <option key={entry.slug} value={entry.slug}>
                      {PLAN_CONTENT[entry.slug]?.nom} —{' '}
                      {planPriceDisplay(entry).main}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor='pays'>Pays d&apos;exercice</Label>
                <select
                  id='pays'
                  className={cx(SELECT_CLASS, 'mt-1.5')}
                  style={redIf('pays')}
                  value={compte.pays}
                  onBlur={() => markTouched('pays')}
                  onChange={(event) =>
                    setCompte((c) => ({
                      ...c,
                      pays: event.target.value,
                      ville: '',
                      indicatif: indicatifDe(event.target.value),
                      aideJuridictionnelle: isFrance(event.target.value)
                        ? c.aideJuridictionnelle
                        : false,
                    }))
                  }
                >
                  <option value='' disabled>
                    Choisissez votre pays
                  </option>
                  {countries.map((entry) => (
                    <option key={entry.slug} value={entry.slug}>
                      {entry.displayName}
                    </option>
                  ))}
                </select>
                <FieldError field='pays' />
              </div>
              <div>
                <Label htmlFor='ville'>Ville</Label>
                {countryCities.length > 0 ? (
                  <select
                    id='ville'
                    className={cx(SELECT_CLASS, 'mt-1.5')}
                    style={redIf('ville')}
                    value={compte.ville}
                    onBlur={() => markTouched('ville')}
                    onChange={(event) =>
                      setCompte((c) => ({ ...c, ville: event.target.value }))
                    }
                  >
                    <option value='' disabled>
                      Choisissez votre ville
                    </option>
                    {countryCities.map((entry) => (
                      <option key={entry.slug} value={entry.slug}>
                        {entry.displayName}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id='ville'
                    className='mt-1.5'
                    style={redIf('ville')}
                    value={compte.ville}
                    disabled={!compte.pays}
                    onBlur={() => markTouched('ville')}
                    onChange={(event) =>
                      setCompte((c) => ({ ...c, ville: event.target.value }))
                    }
                    placeholder='Alger'
                  />
                )}
                <FieldError field='ville' />
              </div>
              {isFrance(compte.pays) && (
                <div className='flex items-start gap-3 rounded-xl border border-primary/25 bg-primary-soft p-4 sm:col-span-2'>
                  <Checkbox
                    id='onboarding-aj'
                    className='mt-0.5'
                    checked={compte.aideJuridictionnelle}
                    onCheckedChange={(checked) =>
                      setCompte((c) => ({
                        ...c,
                        aideJuridictionnelle: checked,
                      }))
                    }
                  />
                  <Label
                    htmlFor='onboarding-aj'
                    className='text-sm font-normal leading-relaxed'
                  >
                    J&apos;accepte les dossiers d&apos;
                    <strong className='font-semibold text-primary-deep'>
                      aide juridictionnelle
                    </strong>{' '}
                    (facultatif — professionnels exerçant en France). Ce critère
                    est croisé avec vos compétences pour apparaître dans les
                    recherches dédiées.
                  </Label>
                </div>
              )}

              <div className='sm:col-span-2'>
                <TelephoneField
                  indicatif={compte.indicatif}
                  onIndicatifChange={(value) =>
                    setCompte((c) => ({ ...c, indicatif: value }))
                  }
                  value={compte.telephone}
                  onChange={(value) =>
                    setCompte((c) => ({ ...c, telephone: value }))
                  }
                />
              </div>

              <div
                className='sm:col-span-2 rounded-xl'
                style={
                  bad('consent')
                    ? { border: '1px solid #dc2626', padding: 12 }
                    : undefined
                }
              >
                <ConsentCgu
                  id='onboarding-consent'
                  pro
                  value={consent}
                  onChange={(next) => {
                    setConsent(next)
                    markTouched('consent')
                  }}
                />
                <FieldError field='consent' />
              </div>

              {showMissing && (
                <div
                  role='alert'
                  className='sm:col-span-2 rounded-xl text-sm'
                  style={{
                    border: '1px solid #f5b5b5',
                    background: '#fdf0f0',
                    color: '#b42318',
                    padding: '10px 14px',
                  }}
                >
                  <strong>Il manque encore :</strong>
                  <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                    {missing.map((entry) => (
                      <li key={entry.key} style={{ listStyle: 'disc' }}>
                        {entry.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {step === 'rdv' && (
            <RdvSuits
              profession={professionName}
              catalogue={skills.filter(
                (skill) =>
                  (skill.speciality ?? '').toLowerCase() ===
                  compte.profession.toLowerCase(),
              )}
              slots={slots}
              slotsState={slotsState}
              value={rdv}
              onChange={setRdv}
            />
          )}

          {step === 'code' && (
            <div className='text-center'>
              <span className='mx-auto grid size-14 place-items-center rounded-full bg-primary-soft text-primary'>
                <LuMailCheck className='size-6' />
              </span>
              {confirmed ? (
                <>
                  <p className='mt-4 font-semibold text-primary-deep'>
                    Adresse confirmée
                  </p>
                  <p className='mx-auto mt-2 max-w-md text-sm text-muted-foreground'>
                    Merci ! Nous continuons…
                  </p>
                </>
              ) : (
                <>
                  <p className='mt-4 font-semibold text-primary-deep'>
                    Validez votre inscription
                  </p>
                  <p className='mx-auto mt-2 max-w-md text-sm text-muted-foreground'>
                    Un code à 6 chiffres a été envoyé à{' '}
                    <strong className='text-primary-deep'>
                      {compte.email || session?.email}
                    </strong>
                    . Votre inscription à l&apos;ordre est ensuite vérifiée par
                    notre équipe sous 48 h.
                  </p>
                  <Input
                    aria-label='Code à 6 chiffres'
                    className='mx-auto mt-5 max-w-[12rem] text-center tracking-[0.4em]'
                    inputMode='numeric'
                    autoComplete='one-time-code'
                    maxLength={8}
                    value={code}
                    disabled={codeBusy}
                    onChange={(event) => {
                      const digits = event.target.value
                        .replace(/\D/g, '')
                        .slice(0, 6)
                      setCode(digits)
                      setCodeError('')
                      if (digits.length === 6) submitCode(digits)
                    }}
                    placeholder='••••••'
                  />
                  {codeError && (
                    <p className='mt-3 text-xs text-destructive' role='alert'>
                      {codeError}
                    </p>
                  )}
                  <div className='mt-3 flex items-center justify-center gap-4'>
                    <button
                      type='button'
                      className='text-xs text-muted-foreground underline underline-offset-4 disabled:no-underline'
                      onClick={resend}
                      disabled={resendIn > 0}
                    >
                      {resendIn > 0
                        ? `Renvoyer le code (${resendIn} s)`
                        : 'Renvoyer le code'}
                    </button>
                  </div>
                  {resendNote && (
                    <p className='mt-3 text-xs text-success'>{resendNote}</p>
                  )}
                </>
              )}
            </div>
          )}

          {/* Access Plus: the step is the payment itself (a year or a month). */}
          {step === 'plan' && planSlug === ACCESS_PLUS && plan && (
            <CheckoutBody
              plan={plan}
              embedded
              countryHint={compte.pays || null}
            />
          )}

          {step === 'done' && (
            <div className='text-center'>
              <span className='mx-auto grid size-14 place-items-center rounded-full bg-primary-soft text-primary'>
                <LuCheckCircle2 className='size-6' />
              </span>
              <p className='mt-4 font-semibold text-primary-deep'>
                Votre inscription est terminée
              </p>
              {applicant ? (
                <>
                  <div className='mx-auto mt-4 max-w-lg rounded-2xl border border-gold/40 bg-gold/10 p-4 text-left text-sm text-primary-deep'>
                    Nous avons bien reçu votre demande pour le plan Suits, et
                    votre rendez-vous d&apos;étude est réservé. Un e-mail de
                    confirmation vous a été envoyé avec le détail du rendez-vous
                    et le lien de visioconférence ; un rappel vous sera envoyé
                    avant l&apos;entretien.
                  </div>
                  <ol className='mx-auto mt-4 max-w-lg list-decimal space-y-1 pl-5 text-left text-sm text-muted-foreground'>
                    <li>Vous échangez avec l&apos;équipe Qanoune en visio.</li>
                    <li>
                      Si votre demande est retenue, vous recevez par e-mail un
                      lien pour régler votre abonnement (un an).
                    </li>
                    <li>
                      L&apos;équipe ouvre alors votre accès : vous recevez un
                      e-mail et pouvez vous connecter.
                    </li>
                  </ol>
                  <Link href='/'>
                    <a className='mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90'>
                      Retour à l&apos;accueil{' '}
                      <LuArrowRight className='size-4' />
                    </a>
                  </Link>
                </>
              ) : (
                <>
                  <div className='mx-auto mt-4 max-w-lg rounded-2xl border border-gold/40 bg-gold/10 p-4 text-left text-sm text-primary-deep'>
                    Nous avons bien reçu votre demande pour le plan Suits, et
                    votre rendez-vous d&apos;étude est réservé.{' '}
                    <strong>Nous vous contacterons très bientôt.</strong> Un
                    e-mail de confirmation vous a été envoyé avec le détail de
                    votre rendez-vous. En attendant, votre profil reste actif au
                    niveau Access.
                  </div>
                  <Link href='/espace-pro'>
                    <a className='mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90'>
                      Accéder à mon espace <LuArrowRight className='size-4' />
                    </a>
                  </Link>
                </>
              )}
            </div>
          )}
        </div>

        {error && (
          <p
            role='alert'
            className='mt-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive'
          >
            {error}{' '}
            {/existe déjà/i.test(error) && (
              <Link
                href={
                  planSlug === ACCESS_PLUS
                    ? `/paiement?plan=${encodeURIComponent(ACCESS_PLUS)}`
                    : '/espace-cabinet'
                }
              >
                <a className='font-medium underline underline-offset-4'>
                  {planSlug === ACCESS_PLUS
                    ? 'Se connecter et reprendre le paiement'
                    : 'Se connecter'}
                </a>
              </Link>
            )}
          </p>
        )}

        {step !== 'done' && (
          <div className='mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5'>
            <Button
              variant='ghost'
              className='rounded-full'
              disabled={backDisabled}
              onClick={goBack}
            >
              <LuArrowLeft className='size-4' /> Retour
            </Button>
            {!(step === 'plan' && planSlug === ACCESS_PLUS) && (
              <Button
                className='rounded-full'
                disabled={primaryDisabled}
                onClick={primaryAction}
              >
                {primaryLabel}
                <LuArrowRight className='size-4' />
              </Button>
            )}
          </div>
        )}
        {step === 'account' && (
          <p className='mt-6 text-center text-xs text-muted-foreground'>
            Avez-vous déjà un compte ?{' '}
            <Link href='/espace-cabinet'>
              <a className='text-primary underline underline-offset-4'>
                Se connecter
              </a>
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}

export default OnboardingForm
