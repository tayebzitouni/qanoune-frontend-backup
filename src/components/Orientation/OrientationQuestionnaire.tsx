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

import AccountAPI from '@/api/account.api'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { Listing } from '@/api/models/listing'
import ProCard from '@/components/Annuaire/ProCard'
import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'
import { useSession } from '@/components/session/SessionProvider'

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

const isOrientationPlan = (value?: string) =>
  fold(value).includes('orientation')

const OrientationQuestionnaire = ({
  questions,
  professionals = [],
  countries = [],
  cities = [],
}: Props) => {
  const { session } = useSession()
  const { orientation } = useCatalogue()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [consent, setConsent] = useState<ConsentState>(EMPTY_CONSENT)
  const [contact, setContact] = useState<ContactState>(EMPTY_CONTACT)
  const [contactSubmitted, setContactSubmitted] = useState(false)
  const [paid, setPaid] = useState(false)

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
        contactSubmitted?: boolean
      }
      if (draft.answers) {
        setAnswers(draft.answers)
        setIndex(questions.length)
      }
      if (draft.contact) setContact(draft.contact)
      if (draft.contactSubmitted) setContactSubmitted(true)
    } catch {
      window.sessionStorage.removeItem(DRAFT_KEY)
    }
  }, [questions.length])

  useEffect(() => {
    if (!contactSubmitted) return
    window.sessionStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ answers, contact, contactSubmitted: true }),
    )
  }, [answers, contact, contactSubmitted])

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

  const questionsComplete = index >= questions.length
  const complete = questionsComplete && contactSubmitted
  const question = questions[index]
  const consentValid = consent.politique && consent.cgu && consent.cgv
  const progress =
    ((Math.min(index, questions.length) + (contactSubmitted ? 1 : 0)) /
      (questions.length + 1)) *
    100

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

  const orderHref = useMemo(() => {
    const contactSummary = contactSubmitted
      ? `\nContact : ${contact.name}, ${contact.email}, ${contact.phone}, ${contact.city}, ${contact.country}`
      : ''
    const params = new URLSearchParams({
      plan: 'e-orientation',
      orientation: `${summary}${contactSummary}`.slice(0, 1000),
    })
    return `/offre-de-service?${params.toString()}`
  }, [contact, contactSubmitted, summary])

  const matches = useMemo(() => {
    if (!complete) return []
    const chosen = questions.flatMap((item) =>
      answerLabel(item).split(' · ').filter(Boolean),
    )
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
                .filter((word) => word.length > 4)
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
    setContactSubmitted(false)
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
              Étape {Math.min(index + 1, questions.length + 1)} sur{' '}
              {questions.length + 1}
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
                    Valider mes choix <LuArrowRight />
                  </button>
                )}
              </div>
            )}

            {questionsComplete && !contactSubmitted && (
              <div className='orientation_current'>
                <Message role='bot'>
                  <strong>
                    Dernière étape : comment les professionnels retenus
                    peuvent-ils vous joindre ?
                  </strong>
                </Message>
                <form
                  className='orientation_contact'
                  onSubmit={(event) => {
                    event.preventDefault()
                    setContactSubmitted(true)
                  }}
                >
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
                </form>
              </div>
            )}

            {complete && (
              <>
                <Message role='user'>
                  {contact.name} · {contact.email} · {contact.phone}
                </Message>
                <Message role='bot'>
                  Merci {contact.name.split(' ')[0]} 🙌 Vos recommandations sont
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
          <Link href={orderHref}>
            <a className='qa_btn is_gold is_lg'>
              <LuCreditCard /> Payer {orientation.prix} ({orientation.prixLocal}
              ) et voir mes résultats
            </a>
          </Link>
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
