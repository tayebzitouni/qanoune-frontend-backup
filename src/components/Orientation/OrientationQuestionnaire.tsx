import Link from 'next/link'
import React, { useEffect, useMemo, useState } from 'react'
import {
  LuArrowLeft,
  LuArrowRight,
  LuBellRing,
  LuCheck,
  LuCreditCard,
  LuLock,
  LuRotateCcw,
  LuSend,
  LuShieldCheck,
  LuUser,
} from 'react-icons/lu'

import api from '@/api'
import AccountAPI from '@/api/account.api'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { Listing } from '@/api/models/listing'
import ProCard from '@/components/Annuaire/ProCard'
import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'
import { signInHref, useSession } from '@/components/session/SessionProvider'

import { OrientationQuestion, orientationSummary } from './questionnaire'

type ConsentState = { politique: boolean; cgu: boolean; cgv: boolean }
type ContactState = {
  name: string
  email: string
  phone: string
  country: string
  city: string
}

type Props = {
  questions: OrientationQuestion[]
  professionals?: Listing[]
  countries?: FlatCountry[]
  cities?: FlatCity[]
  /** The E-Orientation product, so the pay button can open its checkout. */
  productId?: string | null
  productPrice?: number
}

const EMPTY_CONSENT: ConsentState = {
  politique: false,
  cgu: false,
  cgv: false,
}
const EMPTY_CONTACT: ContactState = {
  name: '',
  email: '',
  phone: '',
  country: '',
  city: '',
}
const DRAFT_KEY = 'qanoune.orientation.draft'

const fold = (value = '') =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

// Words that are in nearly every legal skill: matching on them would credit a
// profile with "Droit de la famille" because it lists "droit pénal".
const GENERIC_WORDS = new Set(['droit', 'droits', 'cabinet'])

const isOrientationPlan = (value?: string) =>
  fold(value).includes('orientation')

// The same rule the API applies when it creates the account, so a weak
// password is refused here instead of after the payer has filled the form.
const passwordIssue = (password: string): string | null => {
  if (password.length < 8) return 'au moins 8 caractères'
  if (!/[a-zA-Z]/.test(password)) return 'au moins une lettre'
  if (!/[0-9]/.test(password)) return 'au moins un chiffre'
  return null
}

const OrientationQuestionnaire = ({
  questions,
  professionals = [],
  countries = [],
  cities = [],
  productId = null,
  productPrice = 0,
}: Props) => {
  const { session, loading: sessionLoading, signIn } = useSession()
  const { orientation } = useCatalogue()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [consent, setConsent] = useState<ConsentState>(EMPTY_CONSENT)
  const [contact, setContact] = useState<ContactState>(EMPTY_CONTACT)
  // Kept in memory only: a password never goes into the draft below.
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [contactSubmitted, setContactSubmitted] = useState(false)
  const [paid, setPaid] = useState(false)
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')

  // The hosted checkout leaves this page. Keep only the answers needed to
  // rebuild the matching when the payer comes back; payment authority is never
  // stored here and is still read from the server below.
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY)
      if (!raw) return
      const draft = JSON.parse(raw) as {
        answers?: Record<string, string>
        contact?: ContactState
      }
      if (draft.answers) {
        setAnswers(draft.answers)
        setIndex(questions.length)
      }
      if (draft.contact) setContact(draft.contact)
    } catch {
      window.sessionStorage.removeItem(DRAFT_KEY)
    }
  }, [questions.length])

  useEffect(() => {
    if (!session) return
    AccountAPI.getMine()
      .then((account) => {
        const hasPaidOrientation = account.planSubscriptions?.some(
          (subscription) =>
            subscription.status === 'succeed' &&
            !subscription.canceledAt &&
            (!subscription.expireAt ||
              new Date(subscription.expireAt).getTime() >= Date.now()) &&
            (isOrientationPlan(subscription.plan?.name) ||
              isOrientationPlan(subscription.plan?.displayName)),
        )
        setPaid(Boolean(hasPaidOrientation))
      })
      .catch(() => setPaid(false))
  }, [session])

  // Someone already signed in has given us everything the form would ask, so
  // they go straight from the last question to their results.
  const signedIn = Boolean(session)
  const isClient = session?.accountType?.toUpperCase() === 'CLIENT'
  const questionsComplete = index >= questions.length
  const complete = questionsComplete && (signedIn || contactSubmitted)
  const showContactForm =
    questionsComplete && !sessionLoading && !signedIn && !contactSubmitted
  const question = questions[index]
  const consentValid = consent.politique && consent.cgu && consent.cgv
  const totalSteps = questions.length + (signedIn ? 0 : 1)
  const progress =
    ((Math.min(index, questions.length) +
      (contactSubmitted && !signedIn ? 1 : 0)) /
      totalSteps) *
    100
  const person = signedIn
    ? {
        name:
          [session?.firstName, session?.lastName]
            .filter(Boolean)
            .join(' ')
            .trim() ||
          session?.email ||
          '',
        email: session?.email || '',
      }
    : { name: contact.name, email: contact.email }

  // The answers are only kept once the conversation is over, which is also
  // when the payer may be sent away to the hosted checkout.
  useEffect(() => {
    if (!complete) return
    try {
      window.sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ answers, contact: signedIn ? undefined : contact }),
      )
    } catch {
      // Private mode: the answers simply are not kept across the checkout.
    }
  }, [answers, complete, contact, signedIn])

  const answerLabel = (item: OrientationQuestion) =>
    (answers[item.id] || '')
      .split(',')
      .filter(Boolean)
      .map((id) => item.options.find((option) => option.id === id)?.label)
      .filter(Boolean)
      .join(' · ')

  const summary = useMemo(
    () => orientationSummary(questions, answers),
    [answers, questions],
  )

  const orderSummary = useMemo(() => {
    const contactSummary = contactSubmitted
      ? `\nContact : ${contact.name}, ${contact.email}, ${contact.phone}, ${contact.city}, ${contact.country}`
      : ''
    return `${summary}${contactSummary}`.slice(0, 1000)
  }, [contact, contactSubmitted, summary])

  // Only used when the catalogue does not give us the product to buy directly.
  const orderHref = useMemo(() => {
    const params = new URLSearchParams({
      plan: 'e-orientation',
      orientation: orderSummary,
    })
    return `/offre-de-service?${params.toString()}`
  }, [orderSummary])

  const matches = useMemo(() => {
    if (!complete) return []
    const chosen = questions
      .filter((item) => item.matched !== false)
      .flatMap((item) => answerLabel(item).split(' · ').filter(Boolean))
    return professionals
      .map((professional, sourceIndex) => {
        const address = professional.addresses?.[0]
        const haystack = fold(
          [
            professional.speciality,
            address?.country,
            address?.city,
            ...(professional.languages || []),
            ...(professional.skills || []).map((skill) => skill.displayName),
          ].join(' '),
        )
        const reasons = chosen.filter((choice) => {
          const normalized = fold(choice)
          return (
            normalized.length > 2 &&
            (haystack.includes(normalized) ||
              normalized
                .split(/\s+/)
                .filter((word) => word.length > 4 && !GENERIC_WORDS.has(word))
                .some((word) => haystack.includes(word)))
          )
        })
        const score = Math.min(
          98,
          72 + reasons.length * 5 + (professional.isConfirmed ? 5 : 0),
        )
        return { professional, score, reasons, sourceIndex }
      })
      .sort((a, b) => b.score - a.score || a.sourceIndex - b.sourceIndex)
      .slice(0, 3)
  }, [answers, complete, professionals, questions])

  const availableCities = contact.country
    ? cities.filter((city) => fold(city.country) === fold(contact.country))
    : []

  const choose = (questionId: string, optionId: string, multiple = false) => {
    if (!multiple) {
      setAnswers((current) => ({ ...current, [questionId]: optionId }))
      setIndex((current) => current + 1)
      return
    }
    setAnswers((current) => {
      const selected = (current[questionId] || '').split(',').filter(Boolean)
      const next = selected.includes(optionId)
        ? selected.filter((id) => id !== optionId)
        : [...selected, optionId]
      return { ...current, [questionId]: next.join(',') }
    })
  }

  const restart = () => {
    setAnswers({})
    setIndex(0)
    setContact(EMPTY_CONTACT)
    setPassword('')
    setConfirmPassword('')
    setFormError('')
    setPayError('')
    setContactSubmitted(false)
    try {
      window.sessionStorage.removeItem(DRAFT_KEY)
    } catch {
      // Nothing was kept, nothing to forget.
    }
  }

  const submitContact = (event: React.FormEvent) => {
    event.preventDefault()
    const problem = passwordIssue(password)
    if (problem) {
      setFormError(`Le mot de passe doit contenir ${problem}.`)
      return
    }
    if (password !== confirmPassword) {
      setFormError('Les deux mots de passe ne correspondent pas.')
      return
    }
    setFormError('')
    setContactSubmitted(true)
  }

  // A signed-in client pays straight away on their own account. Someone new
  // gets their client space created with the password they just chose and is
  // then sent to the same hosted checkout.
  const pay = async () => {
    if (!productId || paying) return
    setPaying(true)
    setPayError('')
    try {
      if (signedIn) {
        if (!isClient) {
          throw new Error(
            'L’E-Orientation s’achète avec un compte client. Connectez-vous avec votre compte client pour continuer.',
          )
        }
        window.location.assign(await AccountAPI.changePlan(productId))
        return
      }
      const [firstName, ...rest] = contact.name.trim().split(/\s+/)
      const response = await api.submitRequest({
        client: {
          firstName,
          lastName: rest.join(' ') || firstName,
          email: contact.email.trim(),
          phoneNumber: contact.phone,
          country:
            countries.find((country) => country.slug === contact.country)
              ?.displayName || contact.country,
          city: contact.city,
          password,
          confirmPassword,
        },
        job: {
          productId,
          message: orderSummary,
          meta: { purchaseKind: 'e-orientation' },
        },
        payment: { amount: productPrice },
        acceptTerms: consent.politique && consent.cgu,
        acceptSales: consent.cgv,
      })
      if (response && 'checkoutUrl' in response) {
        // The account exists now: sign the new client in before leaving for the
        // payment, so that coming back they see their results unlocked instead
        // of the form again. A failure here only costs them that convenience.
        try {
          await signIn(contact.email.trim(), password)
        } catch {
          // They can sign in from the confirmation page.
        }
        window.location.assign(response.checkoutUrl)
        return
      }
      throw new Error(
        'Le paiement sécurisé n’est pas disponible pour le moment.',
      )
    } catch (cause) {
      setPayError(
        cause instanceof Error
          ? cause.message
          : 'Impossible de préparer le paiement.',
      )
      setPaying(false)
    }
  }

  const selected = question
    ? (answers[question.id] || '').split(',').filter(Boolean)
    : []

  return (
    <div className='orientation_agent'>
      <section
        className={`orientation_card${paid ? '' : ' is_locked'}`}
        aria-live='polite'
      >
        <fieldset className='orientation_locked_preview'>
          <div className='orientation_consent'>
            <p className='orientation_reassurance'>
              <LuShieldCheck aria-hidden='true' />
              <span>
                <strong>
                  90 % des demandes reçoivent une réponse en moins de 24 h.
                </strong>{' '}
                Notre équipe et nos technologies d’intelligence artificielle
                s’assurent de la qualité de chaque échange.
              </span>
            </p>
            <ConsentCheck
              id='orientation-politique'
              checked={consent.politique}
              onChange={(checked) =>
                setConsent({ ...consent, politique: checked })
              }
            >
              J’accepte de transmettre mes données à Qanoune.com selon la{' '}
              <Link href='/confidentialite'>
                <a>politique de traitement des données</a>
              </Link>
              .
            </ConsentCheck>
            <ConsentCheck
              id='orientation-cgu'
              checked={consent.cgu}
              onChange={(checked) => setConsent({ ...consent, cgu: checked })}
            >
              J’accepte les{' '}
              <Link href='/cgu'>
                <a>conditions générales d’utilisation</a>
              </Link>
              .
            </ConsentCheck>
            <ConsentCheck
              id='orientation-cgv'
              checked={consent.cgv}
              onChange={(checked) => setConsent({ ...consent, cgv: checked })}
            >
              J’accepte les{' '}
              <Link href='/cgv'>
                <a>conditions générales de vente</a>
              </Link>
              .
            </ConsentCheck>
          </div>

          <div className='orientation_progress_header'>
            <span>
              Étape {Math.min(index + 1, totalSteps)} sur {totalSteps}
            </span>
            <strong>{Math.round(progress)} %</strong>
          </div>
          <div className='orientation_progress' aria-hidden='true'>
            <span style={{ width: `${progress}%` }} />
          </div>

          <div
            className='orientation_chat_history'
            aria-label='Conversation d’orientation'
          >
            {questions.slice(0, index).map((item) => (
              <React.Fragment key={item.id}>
                <Message role='bot'>{item.label}</Message>
                <Message role='user'>{answerLabel(item)}</Message>
              </React.Fragment>
            ))}

            {question && (
              <div className='orientation_current'>
                <Message role='bot'>
                  {index === 0 && (
                    <span className='orientation_greeting'>
                      Bonjour 👋 Je suis l’assistant d’orientation Qanoune.
                    </span>
                  )}
                  <strong id='orientation-question'>{question.label}</strong>
                  {question.help && <small>{question.help}</small>}
                </Message>
                <div
                  className='orientation_choices'
                  role={question.multiple ? 'group' : 'radiogroup'}
                >
                  {question.options.map((option) => {
                    const checked = selected.includes(option.id)
                    return (
                      <button
                        type='button'
                        className={
                          checked
                            ? 'orientation_choice is_selected'
                            : 'orientation_choice'
                        }
                        key={option.id}
                        role={question.multiple ? 'checkbox' : 'radio'}
                        aria-checked={checked}
                        disabled={!consentValid}
                        onClick={() =>
                          choose(question.id, option.id, question.multiple)
                        }
                      >
                        {checked && <LuCheck aria-hidden='true' />}
                        <span>{option.label}</span>
                      </button>
                    )
                  })}
                </div>
                {question.multiple && (
                  <button
                    type='button'
                    className='qa_btn is_primary orientation_validate'
                    disabled={!consentValid || !selected.length}
                    onClick={() => setIndex((current) => current + 1)}
                  >
                    {question.validateLabel || 'Valider mes choix'}{' '}
                    <LuArrowRight />
                  </button>
                )}
              </div>
            )}

            {showContactForm && (
              <div className='orientation_current'>
                <Message role='bot'>
                  <strong>
                    Dernière étape : comment les professionnels retenus
                    peuvent-ils vous joindre ?
                  </strong>
                  <small>
                    Votre mot de passe crée votre espace client Qanoune, où vous
                    retrouvez vos résultats.
                  </small>
                </Message>
                <form className='orientation_contact' onSubmit={submitContact}>
                  <Field label='Nom complet' id='orientation-name'>
                    <input
                      id='orientation-name'
                      value={contact.name}
                      onChange={(event) =>
                        setContact({ ...contact, name: event.target.value })
                      }
                      required
                    />
                  </Field>
                  <Field label='E-mail' id='orientation-email'>
                    <input
                      id='orientation-email'
                      type='email'
                      value={contact.email}
                      onChange={(event) =>
                        setContact({ ...contact, email: event.target.value })
                      }
                      required
                    />
                  </Field>
                  <Field label='Mot de passe' id='orientation-password'>
                    <input
                      id='orientation-password'
                      type='password'
                      autoComplete='new-password'
                      minLength={8}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                  </Field>
                  <Field
                    label='Confirmer le mot de passe'
                    id='orientation-confirm-password'
                  >
                    <input
                      id='orientation-confirm-password'
                      type='password'
                      autoComplete='new-password'
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      required
                    />
                  </Field>
                  <Field label='Pays' id='orientation-country'>
                    <select
                      id='orientation-country'
                      value={contact.country}
                      onChange={(event) =>
                        setContact({
                          ...contact,
                          country: event.target.value,
                          city: '',
                        })
                      }
                      required
                    >
                      <option value=''>Choisir un pays</option>
                      {countries.map((country) => (
                        <option key={country.slug} value={country.slug}>
                          {country.displayName}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label='Ville' id='orientation-city'>
                    <select
                      id='orientation-city'
                      value={contact.city}
                      onChange={(event) =>
                        setContact({ ...contact, city: event.target.value })
                      }
                      disabled={!contact.country}
                      required
                    >
                      <option value=''>Choisir une ville</option>
                      {availableCities.map((city) => (
                        <option
                          key={`${city.country}-${city.slug}`}
                          value={city.displayName}
                        >
                          {city.displayName}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label='Téléphone' id='orientation-phone'>
                    <input
                      id='orientation-phone'
                      type='tel'
                      value={contact.phone}
                      onChange={(event) =>
                        setContact({ ...contact, phone: event.target.value })
                      }
                      required
                    />
                  </Field>
                  <button
                    type='submit'
                    className='qa_btn is_primary orientation_contact_submit'
                  >
                    Envoyer mon besoin <LuArrowRight />
                  </button>
                  <p className='orientation_contact_note'>
                    8 caractères minimum, avec une lettre et un chiffre. Déjà un
                    compte ?{' '}
                    <Link href={signInHref('/orientation')}>
                      <a>Connectez-vous</a>
                    </Link>
                  </p>
                  {formError && (
                    <p className='orientation_form_error' role='alert'>
                      {formError}
                    </p>
                  )}
                </form>
              </div>
            )}

            {complete && (
              <>
                <Message role='user'>
                  {person.name} · {person.email}
                  {!signedIn && contact.phone ? ` · ${contact.phone}` : ''}
                </Message>
                <Message role='bot'>
                  Merci {person.name.split(' ')[0]} 🙌 Vos recommandations sont
                  prêtes.
                </Message>
              </>
            )}
          </div>

          <div className='orientation_composer'>
            <span>
              <LuSend aria-hidden='true' />
              {!consentValid
                ? 'Cochez les trois cases de consentement pour répondre'
                : complete
                  ? 'Conversation terminée — vos recommandations sont prêtes'
                  : 'Répondez en choisissant une proposition ci-dessus'}
            </span>
            {index > 0 && (
              <button type='button' onClick={restart}>
                <LuRotateCcw /> Recommencer
              </button>
            )}
          </div>

          {index > 0 && !questionsComplete && (
            <button
              type='button'
              className='orientation_back'
              onClick={() => setIndex((current) => Math.max(current - 1, 0))}
            >
              <LuArrowLeft /> Précédent
            </button>
          )}
        </fieldset>
      </section>

      {complete && !paid && (
        <div className='orientation_payment orientation_gate'>
          <span className='orientation_payment_badge'>
            <LuLock aria-hidden='true' /> Accès verrouillé
          </span>
          <h3>Débloquez vos résultats E‑Orientation</h3>
          <p>
            Votre conversation et le matching sont terminés. Les profils
            calculés restent verrouillés jusqu’à la confirmation du paiement par
            Qanoune.
          </p>
          <p className='orientation_payment_security'>
            <LuShieldCheck /> Paiement sécurisé · accès lié à votre espace
            client.
          </p>
          {productId ? (
            <button
              type='button'
              className='qa_btn is_gold is_lg'
              onClick={pay}
              disabled={paying}
            >
              <LuCreditCard />{' '}
              {paying
                ? 'Préparation du paiement…'
                : `Payer ${orientation.prix} (${orientation.prixLocal}) et voir mes résultats`}
            </button>
          ) : (
            <Link href={orderHref}>
              <a className='qa_btn is_gold is_lg'>
                <LuCreditCard /> Payer {orientation.prix} (
                {orientation.prixLocal}) et voir mes résultats
              </a>
            </Link>
          )}
          {payError && (
            <p className='orientation_form_error' role='alert'>
              {payError}{' '}
              {!signedIn && (
                <Link href={signInHref('/orientation')}>
                  <a>Se connecter</a>
                </Link>
              )}
            </p>
          )}
        </div>
      )}

      {complete && (
        <section
          className='orientation_results'
          aria-label='Professionnels recommandés'
        >
          <div className='orientation_results_notice'>
            <LuBellRing aria-hidden='true' />
            <p>
              Voici les profils les plus compatibles avec votre situation.
              {!paid && <strong> Ils restent voilés jusqu’au paiement.</strong>}
            </p>
          </div>

          {matches.length ? (
            matches.map(({ professional, score, reasons }) => (
              <div className='orientation_result' key={professional.id}>
                <div className='orientation_match_tags'>
                  <strong>{score}% de correspondance</strong>
                  {reasons.slice(0, 3).map((reason) => (
                    <span key={reason}>{reason}</span>
                  ))}
                </div>
                <div
                  className={
                    paid
                      ? 'orientation_result_card'
                      : 'orientation_result_card is_locked'
                  }
                  aria-disabled={!paid}
                >
                  <ProCard listing={professional} layout='list' />
                </div>
              </div>
            ))
          ) : (
            <p className='orientation_no_results'>
              Aucun profil compatible n’est disponible pour le moment.
            </p>
          )}

          {paid ? (
            <div className='orientation_unlocked'>
              <LuCheck />
              <span>
                <strong>Profils débloqués.</strong> Vous pouvez maintenant
                ouvrir les fiches et contacter les professionnels.
              </span>
            </div>
          ) : (
            <div className='orientation_results_notice'>
              <LuLock aria-hidden='true' />
              <p>
                Matching calculé. Le paiement confirmé par le serveur débloque
                l’accès aux fiches et aux coordonnées.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

const ConsentCheck = ({
  id,
  checked,
  onChange,
  children,
}: {
  id: string
  checked: boolean
  onChange: (checked: boolean) => void
  children: React.ReactNode
}) => (
  <label className='orientation_consent_row' htmlFor={id}>
    <input
      id={id}
      type='checkbox'
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
    <span>{children}</span>
  </label>
)

const Message = ({
  role,
  children,
}: {
  role: 'bot' | 'user'
  children: React.ReactNode
}) => (
  <div className={`orientation_message is_${role}`}>
    {role === 'bot' && (
      <img
        className='orientation_avatar'
        src='/img/qanoune-avatar.png'
        alt=''
      />
    )}
    <div className='orientation_bubble'>{children}</div>
    {role === 'user' && (
      <span className='orientation_user_icon'>
        <LuUser aria-hidden='true' />
      </span>
    )}
  </div>
)

const Field = ({
  id,
  label,
  children,
}: {
  id: string
  label: string
  children: React.ReactNode
}) => (
  <div className='orientation_field'>
    <label htmlFor={id}>{label}</label>
    {children}
  </div>
)

export default OrientationQuestionnaire
