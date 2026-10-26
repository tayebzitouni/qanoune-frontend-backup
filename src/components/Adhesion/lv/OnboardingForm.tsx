import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LuArrowLeft,
  LuArrowRight,
  LuCheck,
  LuCheckCircle2,
  LuMailCheck,
  LuRocket,
} from 'react-icons/lu'

import api from '@/api'
import AccountAPI, { AccountError } from '@/api/account.api'
import { FlatCity, FlatCountry, FlatProfession } from '@/api/models/common'
import { Product } from '@/api/models/product'
import { planPriceDisplay } from '@/api/planPricing'
import SpaceAPI from '@/api/space.api'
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

const ANCIENNETES = [
  'Moins de 3 ans',
  '3 à 7 ans',
  '8 à 15 ans',
  'Plus de 15 ans',
]
const DISPONIBILITES = ['Sous 24 h', 'Sous 48 h', 'Sous 72 h', 'Selon agenda']
const LANGUES = [
  'Français',
  'Arabe',
  'Anglais',
  'Tamazight',
  'Espagnol',
  'Italien',
]
const PRESENCES = [
  'Oui — site web du cabinet',
  'Oui — réseaux sociaux uniquement',
  'Oui — site web et réseaux sociaux',
  'Non, pas encore',
]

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
  planInitial,
  requestedPlan,
  sectionClassName = 'w-full',
}: Props) => {
  const router = useRouter()
  const { session, loading: sessionLoading, signIn } = useSession()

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
          .then((application) => setStep(application ? 'plan' : 'rdv'))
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
  const [touched, setTouched] = useState(false)
  const [consent, setConsent] = useState<ConsentState>(consentVide)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [rdv, setRdv] = useState<RdvSuitsState>(rdvSuitsVide)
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

  const [suite, setSuite] = useState({
    anciennete: ANCIENNETES[0],
    disponibilite: DISPONIBILITES[0],
    competences: '',
    langues: [] as string[],
    presence: PRESENCES[0],
    siteWeb: '',
    linkedin: '',
    facebook: '',
    references: '',
    domaines: '',
    verification: '',
    engagement: false,
  })
  const [cardId, setCardId] = useState<File | null>(null)
  const [cardPro, setCardPro] = useState<File | null>(null)

  const plan = orderedPlans.find((entry) => entry.slug === planSlug)
  const content = PLAN_CONTENT[planSlug]
  const avecRdv = planSlug === SUITS
  const professionName =
    professions.find((entry) => entry.slug === compte.profession)
      ?.displayName ?? 'Avocat'

  const etapes = avecRdv
    ? ['Compte', 'Rendez-vous', 'Validation', 'Plan', 'Mise en ligne']
    : ['Compte', 'Validation', 'Plan', 'Mise en ligne']
  const etapeAffichee = useMemo(() => {
    const order: Step[] = avecRdv
      ? ['account', 'rdv', 'code', 'plan', 'done']
      : ['account', 'code', 'plan', 'done']
    return Math.max(0, order.indexOf(step))
  }, [avecRdv, step])

  // The team's slots are only needed when a Suits request is under way.
  useEffect(() => {
    if (!avecRdv) return
    let cancelled = false
    setSlotsState('loading')
    SuitsAPI.slots()
      .then((list) => {
        if (cancelled) return
        setSlots(list)
        setSlotsState('ready')
      })
      .catch(() => {
        // Slots need a session: before the account exists they are simply not
        // asked for yet.
        if (!cancelled) setSlotsState(session ? 'failed' : 'loading')
      })
    return () => {
      cancelled = true
    }
  }, [avecRdv, step, session])

  // Someone already signed in as a cabinet who comes back for the next step of
  // the plan they chose (paying, or the Suits request) is taken to it.
  useEffect(() => {
    if (sessionLoading || !session) return
    if (session.accountType?.toUpperCase() !== 'PRO') return
    if (step !== 'account') return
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
        .then((application) => setStep(application ? 'plan' : 'rdv'))
        .catch(() => setStep('rdv'))
    }
    // Read once, when the session is known: moving between steps must not read
    // it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionLoading, session])

  const toggleLangue = (langue: string) =>
    setSuite((current) => ({
      ...current,
      langues: current.langues.includes(langue)
        ? current.langues.filter((entry) => entry !== langue)
        : [...current.langues, langue],
    }))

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
    !mismatch &&
    compte.profession &&
    compte.pays &&
    compte.ville.trim() &&
    consentValide(consent, true)

  /* ----------------------------------------------------------- the code step */

  const toSpace = useCallback(() => {
    router.push('/espace-pro')
  }, [router])

  // Past the code: nothing more for Access, a payment for Access Plus, the request
  // itself for Suits.
  const afterCode = useCallback(() => {
    if (planSlug === ACCESS) toSpace()
    else setStep('plan')
  }, [planSlug, toSpace])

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
    setSaving(true)
    try {
      await api.registerCabinet({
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
      await signIn(compte.email.trim(), compte.password)
    } catch {
      setError(
        'Votre compte est créé, mais la connexion automatique a échoué. Connectez-vous avec votre e-mail et votre mot de passe.',
      )
      setSaving(false)
      return
    }
    setSaving(false)
    setResendIn(RESEND_SECONDS)
    setStep(avecRdv ? 'rdv' : 'code')
  }

  const bookMeeting = async () => {
    setError('')
    setSaving(true)
    try {
      await SuitsAPI.book({
        meetingAt: rdv.meetingAt,
        answers: rdvAnswers(rdv),
      })
      setStep('code')
    } catch (caught) {
      setError(
        caught instanceof SuitsError
          ? caught.message
          : 'Le rendez-vous n’a pas pu être réservé.',
      )
      // A slot taken in the meantime: show the fresh list.
      if (caught instanceof SuitsError && caught.status === 409) {
        setRdv((current) => ({ ...current, meetingAt: '' }))
        SuitsAPI.slots()
          .then(setSlots)
          .catch(() => undefined)
      }
    }
    setSaving(false)
  }

  const sendSuitsRequest = async () => {
    setError('')
    setSaving(true)
    try {
      await SuitsAPI.complete({
        seniority: suite.anciennete,
        availability: suite.disponibilite,
        competences: suite.competences,
        languages: suite.langues,
        onlinePresence: suite.presence,
        website: suite.siteWeb,
        linkedin: suite.linkedin,
        otherNetworks: suite.facebook,
        references: suite.references,
        domains: suite.domaines,
        verification: suite.verification,
        certified: suite.engagement,
      })
    } catch (caught) {
      setError(
        caught instanceof SuitsError
          ? caught.message
          : 'Votre demande n’a pas pu être enregistrée.',
      )
      setSaving(false)
      return
    }

    // The cards are what the team checks first; the request stands without them
    // and they can be sent again from the space.
    try {
      if (cardId) await SpaceAPI.uploadDocument('identity', cardId)
      if (cardPro) await SpaceAPI.uploadDocument('professional', cardPro)
    } catch {
      setError(
        'Votre demande est enregistrée, mais vos pièces n’ont pas pu être envoyées : vous pourrez les ajouter depuis votre espace.',
      )
    }
    setSaving(false)
    setStep('done')
  }

  const goBack = () => {
    setError('')
    if (step === 'code' && avecRdv) setStep('rdv')
    else if (step === 'plan') setStep('code')
  }

  const backDisabled =
    step === 'account' ||
    step === 'rdv' ||
    step === 'done' ||
    (step === 'code' && !avecRdv)

  const suitsReady =
    suite.engagement && Boolean(cardId) && Boolean(cardPro) && !saving
  const primaryDisabled =
    saving ||
    (step === 'account' && !compteValide) ||
    (step === 'rdv' && !rdvSuitsValide(rdv)) ||
    (step === 'code' && !confirmed) ||
    (step === 'plan' && planSlug === SUITS && !suitsReady)

  const primaryAction = () => {
    if (step === 'account') createAccount()
    else if (step === 'rdv') bookMeeting()
    else if (step === 'code') afterCode()
    else if (step === 'plan') {
      if (planSlug === SUITS) sendSuitsRequest()
      else router.push(`/paiement?plan=${ACCESS_PLUS}`)
    }
  }

  const primaryLabel =
    step === 'account'
      ? 'Créer mon compte'
      : step === 'rdv'
        ? 'Confirmer le rendez-vous'
        : step === 'code'
          ? 'Continuer'
          : planSlug === SUITS
            ? 'Envoyer ma demande'
            : 'Valider et payer'

  /* ------------------------------------------------------------------ markup */

  const price = plan ? planPriceDisplay(plan) : null

  return (
    <section className={sectionClassName}>
      <div className='qanoune-form rounded-lg border border-border bg-card p-6 text-card-foreground md:p-8'>
        <ol
          aria-label='Étapes de l’inscription'
          className={cx(
            'grid grid-cols-2 gap-3 border-b border-border pb-5',
            avecRdv ? 'sm:grid-cols-5' : 'sm:grid-cols-4',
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
                  value={compte.prenom}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, prenom: event.target.value }))
                  }
                  placeholder='Yasmine'
                />
              </div>
              <div>
                <Label htmlFor='nom'>Nom du responsable</Label>
                <Input
                  id='nom'
                  className='mt-1.5'
                  autoComplete='family-name'
                  value={compte.nom}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, nom: event.target.value }))
                  }
                  placeholder='Benali'
                />
              </div>
              <div>
                <Label htmlFor='email'>E-mail professionnel</Label>
                <Input
                  id='email'
                  type='email'
                  autoComplete='email'
                  placeholder='E-mail professionnel'
                  className='mt-1.5'
                  value={compte.email}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, email: event.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor='profession'>Profession</Label>
                <select
                  id='profession'
                  className={cx(SELECT_CLASS, 'mt-1.5')}
                  value={compte.profession}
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
              </div>
              <div>
                <Label htmlFor='password'>Mot de passe</Label>
                <Input
                  id='password'
                  type='password'
                  autoComplete='new-password'
                  placeholder='Au moins 8 caractères'
                  className='mt-1.5'
                  value={compte.password}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, password: event.target.value }))
                  }
                  onBlur={() => setTouched(true)}
                />
                {touched && compte.password && passwordProblem && (
                  <p className='mt-1 text-xs text-destructive'>
                    {passwordProblem}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor='confirm'>Confirmer le mot de passe</Label>
                <Input
                  id='confirm'
                  type='password'
                  autoComplete='new-password'
                  className='mt-1.5'
                  value={compte.confirm}
                  onChange={(event) =>
                    setCompte((c) => ({ ...c, confirm: event.target.value }))
                  }
                  onBlur={() => setTouched(true)}
                />
                {touched && compte.confirm && mismatch && (
                  <p className='mt-1 text-xs text-destructive'>
                    Les mots de passe ne correspondent pas
                  </p>
                )}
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
                  value={compte.pays}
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
              </div>
              <div>
                <Label htmlFor='ville'>Ville</Label>
                {countryCities.length > 0 ? (
                  <select
                    id='ville'
                    className={cx(SELECT_CLASS, 'mt-1.5')}
                    value={compte.ville}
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
                    value={compte.ville}
                    disabled={!compte.pays}
                    onChange={(event) =>
                      setCompte((c) => ({ ...c, ville: event.target.value }))
                    }
                    placeholder='Alger'
                  />
                )}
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

              <ConsentCgu
                className='sm:col-span-2'
                id='onboarding-consent'
                pro
                value={consent}
                onChange={setConsent}
              />
            </div>
          )}

          {step === 'rdv' && (
            <RdvSuits
              profession={professionName}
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
                    <button
                      type='button'
                      className='text-xs font-medium text-primary underline underline-offset-4'
                      onClick={afterCode}
                    >
                      Passer cette étape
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
            <CheckoutBody plan={plan} embedded />
          )}

          {step === 'plan' && planSlug !== ACCESS_PLUS && plan && content && (
            <div className='space-y-4'>
              <div className='rounded-2xl border border-border p-5'>
                <div className='flex flex-wrap items-baseline justify-between gap-2'>
                  <p className='text-sm font-semibold text-primary-deep'>
                    Plan {content.nom}
                  </p>
                  <p className='text-sm font-semibold text-primary'>
                    {price?.main}
                  </p>
                </div>
                {price?.detail && (
                  <p className='mt-2 text-xs text-muted-foreground'>
                    {price.detail}
                  </p>
                )}
                {content.intro && (
                  <p className='mt-4 text-sm font-medium text-primary-deep'>
                    {content.intro}
                  </p>
                )}
                <ul className='mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2'>
                  {content.avantages.map((line) => (
                    <li key={line} className='flex gap-2'>
                      <LuCheck className='mt-0.5 size-4 shrink-0 text-primary' />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                {content.conditions && (
                  <div className='mt-4 rounded-xl border border-primary/25 bg-primary-soft p-4'>
                    <p className='text-xs font-semibold uppercase tracking-wide text-primary-deep'>
                      Conditions d&apos;accès
                    </p>
                    <ul className='mt-2 space-y-1 text-sm text-primary-deep/85'>
                      {content.conditions.map((line) => (
                        <li key={line}>• {line}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {content.note && (
                  <p className='mt-4 text-xs text-primary'>{content.note}</p>
                )}
              </div>

              {planSlug === SUITS && (
                <div className='space-y-4 rounded-2xl border border-primary/25 bg-primary-soft p-5'>
                  <p className='text-sm font-semibold text-primary-deep'>
                    Demande d&apos;éligibilité au plan Suits
                  </p>
                  <p className='text-xs text-primary-deep/80'>
                    Votre demande sera étudiée par l&apos;équipe Qanoune.com.
                    L&apos;accès à Suits n&apos;est pas automatique et reste
                    soumis à vérification et validation de votre profil.
                  </p>

                  <div className='grid gap-4 sm:grid-cols-2'>
                    <div className='space-y-1.5'>
                      <Label htmlFor='anciennete'>
                        Ancienneté professionnelle
                      </Label>
                      <select
                        id='anciennete'
                        value={suite.anciennete}
                        onChange={(event) =>
                          setSuite((s) => ({
                            ...s,
                            anciennete: event.target.value,
                          }))
                        }
                        className={SELECT_CLASS}
                      >
                        {ANCIENNETES.map((entry) => (
                          <option key={entry}>{entry}</option>
                        ))}
                      </select>
                    </div>
                    <div className='space-y-1.5'>
                      <Label htmlFor='dispo'>
                        Disponibilité pour les mises en relation
                      </Label>
                      <select
                        id='dispo'
                        value={suite.disponibilite}
                        onChange={(event) =>
                          setSuite((s) => ({
                            ...s,
                            disponibilite: event.target.value,
                          }))
                        }
                        className={SELECT_CLASS}
                      >
                        {DISPONIBILITES.map((entry) => (
                          <option key={entry}>{entry}</option>
                        ))}
                      </select>
                    </div>
                    <div className='space-y-1.5 sm:col-span-2'>
                      <Label htmlFor='competences'>
                        Compétences clés affichées sur votre fiche
                      </Label>
                      <Input
                        id='competences'
                        value={suite.competences}
                        onChange={(event) =>
                          setSuite((s) => ({
                            ...s,
                            competences: event.target.value,
                          }))
                        }
                        placeholder="Rédaction de contrats, arbitrage, fusions-acquisitions, prud'hommes…"
                      />
                    </div>
                    <div className='space-y-2 sm:col-span-2'>
                      <Label>Langues de travail</Label>
                      <div className='flex flex-wrap gap-2'>
                        {LANGUES.map((langue) => {
                          const actif = suite.langues.includes(langue)
                          return (
                            <button
                              key={langue}
                              type='button'
                              onClick={() => toggleLangue(langue)}
                              className={cx(
                                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                                actif
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-input bg-background text-muted-foreground hover:border-primary',
                              )}
                            >
                              {langue}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                    <div className='space-y-1.5 sm:col-span-2'>
                      <Label htmlFor='presence'>
                        Présence en ligne du cabinet
                      </Label>
                      <select
                        id='presence'
                        value={suite.presence}
                        onChange={(event) =>
                          setSuite((s) => ({
                            ...s,
                            presence: event.target.value,
                          }))
                        }
                        className={SELECT_CLASS}
                      >
                        {PRESENCES.map((entry) => (
                          <option key={entry}>{entry}</option>
                        ))}
                      </select>
                    </div>
                    {(suite.presence === 'Oui — site web du cabinet' ||
                      suite.presence ===
                        'Oui — site web et réseaux sociaux') && (
                      <div className='space-y-1.5 sm:col-span-2'>
                        <Label htmlFor='site-web'>Site web du cabinet</Label>
                        <Input
                          id='site-web'
                          value={suite.siteWeb}
                          onChange={(event) =>
                            setSuite((s) => ({
                              ...s,
                              siteWeb: event.target.value,
                            }))
                          }
                          placeholder='https://cabinet-exemple.com'
                        />
                      </div>
                    )}
                    {(suite.presence === 'Oui — réseaux sociaux uniquement' ||
                      suite.presence ===
                        'Oui — site web et réseaux sociaux') && (
                      <>
                        <div className='space-y-1.5'>
                          <Label htmlFor='linkedin'>LinkedIn</Label>
                          <Input
                            id='linkedin'
                            value={suite.linkedin}
                            onChange={(event) =>
                              setSuite((s) => ({
                                ...s,
                                linkedin: event.target.value,
                              }))
                            }
                            placeholder='linkedin.com/in/…'
                          />
                        </div>
                        <div className='space-y-1.5 sm:col-span-2'>
                          <Label htmlFor='facebook'>
                            Autres réseaux (Facebook, Instagram, X…)
                          </Label>
                          <Input
                            id='facebook'
                            value={suite.facebook}
                            onChange={(event) =>
                              setSuite((s) => ({
                                ...s,
                                facebook: event.target.value,
                              }))
                            }
                            placeholder='facebook.com/cabinet — instagram.com/cabinet'
                          />
                        </div>
                      </>
                    )}
                    <div className='space-y-1.5 sm:col-span-2'>
                      <Label htmlFor='references'>
                        Références et expérience significatives
                      </Label>
                      <textarea
                        id='references'
                        rows={3}
                        value={suite.references}
                        onChange={(event) =>
                          setSuite((s) => ({
                            ...s,
                            references: event.target.value,
                          }))
                        }
                        placeholder="Dossiers marquants, domaines d'expertise, publications, distinctions…"
                        className='w-full rounded-lg border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                      />
                    </div>
                    <div className='space-y-1.5 sm:col-span-2'>
                      <Label htmlFor='domaines'>
                        Domaines d&apos;intervention
                      </Label>
                      <Input
                        id='domaines'
                        value={suite.domaines}
                        onChange={(event) =>
                          setSuite((s) => ({
                            ...s,
                            domaines: event.target.value,
                          }))
                        }
                        placeholder='Droit des affaires, droit social, contentieux…'
                      />
                    </div>
                    <div className='space-y-1.5 sm:col-span-2'>
                      <Label htmlFor='verification'>
                        Éléments de vérification (n° d&apos;inscription, ordre,
                        barreau…)
                      </Label>
                      <Input
                        id='verification'
                        value={suite.verification}
                        onChange={(event) =>
                          setSuite((s) => ({
                            ...s,
                            verification: event.target.value,
                          }))
                        }
                        placeholder='Barreau d’Alger — n° 12345'
                      />
                    </div>
                    <div className='space-y-1.5'>
                      <Label htmlFor='card-id'>Carte d&apos;identité</Label>
                      <input
                        id='card-id'
                        type='file'
                        accept='image/*,application/pdf'
                        onChange={(event) =>
                          setCardId(event.currentTarget.files?.[0] ?? null)
                        }
                        className='block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground'
                      />
                    </div>
                    <div className='space-y-1.5'>
                      <Label htmlFor='card-pro'>Carte professionnelle</Label>
                      <input
                        id='card-pro'
                        type='file'
                        accept='image/*,application/pdf'
                        onChange={(event) =>
                          setCardPro(event.currentTarget.files?.[0] ?? null)
                        }
                        className='block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground'
                      />
                    </div>
                  </div>
                  <div className='flex items-start gap-3 text-xs text-primary-deep'>
                    <Checkbox
                      id='suits-engagement'
                      checked={suite.engagement}
                      onCheckedChange={(checked) =>
                        setSuite((s) => ({ ...s, engagement: checked }))
                      }
                    />
                    <Label
                      htmlFor='suits-engagement'
                      className='text-xs font-normal leading-normal'
                    >
                      Je certifie l&apos;exactitude des informations transmises
                      et j&apos;accepte leur vérification par Qanoune.com.
                    </Label>
                  </div>
                </div>
              )}

              <p className='text-xs text-muted-foreground'>
                Vous pourrez changer de plan à tout moment depuis votre espace
                cabinet.
              </p>
            </div>
          )}

          {step === 'done' && (
            <div className='text-center'>
              <span className='mx-auto grid size-14 place-items-center rounded-full bg-primary-soft text-primary'>
                <LuCheckCircle2 className='size-6' />
              </span>
              <p className='mt-4 font-semibold text-primary-deep'>
                Votre demande est envoyée
              </p>
              <div className='mx-auto mt-4 max-w-lg rounded-2xl border border-gold/40 bg-gold/10 p-4 text-left text-sm text-primary-deep'>
                Statut : <strong>en attente de validation</strong>. Votre
                demande d&apos;accès au plan Suits sera étudiée par
                l&apos;équipe Qanoune.com (expérience, références, disponibilité
                et vérification des informations). En attendant, votre profil
                reste actif au niveau Access.
              </div>
              <Link href='/espace-pro'>
                <a className='mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90'>
                  Accéder à mon espace <LuArrowRight className='size-4' />
                </a>
              </Link>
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
              <Link href='/espace-cabinet'>
                <a className='font-medium underline underline-offset-4'>
                  Se connecter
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
                {step === 'plan' && <LuRocket className='size-4' />}
                {primaryLabel}
                {step !== 'plan' && <LuArrowRight className='size-4' />}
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
