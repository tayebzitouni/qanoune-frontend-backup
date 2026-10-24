import Head from 'next/head'
import Link from 'next/link'
import { GetServerSideProps } from 'next/types'
import React, { useState } from 'react'
import {
  LuArrowLeft,
  LuCheckCircle2,
  LuMessageSquare,
  LuSend,
  LuShieldCheck,
} from 'react-icons/lu'

import api from '@/api'
import Specialities from '@/api/enums/specialities.enum'
import MessageAPI, { MessageError } from '@/api/message.api'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { Listing } from '@/api/models/listing'
import {
  MESSAGE_MAX_LENGTH,
  MESSAGE_MIN_LENGTH,
  MESSAGE_SUBJECTS,
  MessageDraft,
  MessageReceipt,
} from '@/api/models/message'
import {
  findDemo,
  isDemoId,
  isDemoMode,
} from '@/components/Annuaire/demoProfessionals'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import {
  PaysField,
  TelephoneField,
  VilleField,
} from '@/components/Reservation/ContactFields'
import { indicatifDe } from '@/components/Reservation/data'
import Layout from '@/Layouts/Layout'
import { capitalise } from '@/utils'

/*
 * Écrire à un professionnel.
 *
 * Ported from the Qanoune Connect export (routes/message.$id.tsx). Two
 * departures from it:
 *
 *  - The export faked the send: submitting flipped a local `envoye` flag and
 *    nothing left the browser. Here the form posts to /messages, which stores
 *    the message and mails both sides, so the reference on the confirmation
 *    screen is the one in the database.
 *  - The identity strip shows what a listing actually carries. The export also
 *    printed a "Professionnel vérifié" badge; no such field exists, and the
 *    annuaire card and profile both leave it out for the same reason.
 *
 * The contact inputs are the funnel's, imported rather than copied — the export
 * shares one contact-fields component between this page and /reservation too.
 * They carry reservation.css's `resa_*` classes, which is why this sheet styles
 * the frame and not the fields.
 */

const honorificFor = (speciality: Specialities): string =>
  speciality === Specialities.AVOCAT ? 'Maître ' : ''

type Props = {
  listing: Listing
  countries: FlatCountry[]
  cities: FlatCity[]
}

const Page = ({ listing, countries, cities }: Props) => {
  const countryOptions = countries
    .map((c) => c.displayName)
    .concat('Autre pays')
  const { id, firstName, lastName, speciality, addresses } = listing

  const address = addresses?.[0]
  const country = address?.country ?? ''
  const place = [address?.city, country].filter(Boolean).join(', ')
  const fullName = capitalise(
    `${honorificFor(speciality)}${lastName} ${firstName}`,
  )
  const profileUrl = `/annuaire/${id}`

  const [draft, setDraft] = useState<MessageDraft>({
    subject: MESSAGE_SUBJECTS[0],
    body: '',
    firstName: '',
    lastName: '',
    email: '',
    // The cabinet's own country is the likeliest answer, as in the export.
    country: country || 'Algérie',
    city: '',
    dialCode: indicatifDe(country || 'Algérie'),
    phone: '',
  })
  const [consent, setConsent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState<MessageReceipt | null>(null)

  const set = <K extends keyof MessageDraft>(key: K, value: MessageDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))

  const bodyLength = draft.body.trim().length
  const valid =
    bodyLength >= MESSAGE_MIN_LENGTH &&
    bodyLength <= MESSAGE_MAX_LENGTH &&
    Boolean(draft.firstName.trim()) &&
    Boolean(draft.lastName.trim()) &&
    draft.email.includes('@') &&
    consent

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!valid || sending) return

    // A demo profile is not a real professional: never post it to the API.
    if (isDemoId(id)) {
      setError(
        'Profil de démonstration : l’envoi de messages est désactivé sur cet aperçu.',
      )
      return
    }

    setSending(true)
    setError('')
    try {
      setReceipt(await MessageAPI.send(id, draft))
    } catch (caught) {
      setError(
        caught instanceof MessageError
          ? caught.message
          : "Votre message n'a pas pu être envoyé. Réessayez dans un instant.",
      )
    }
    setSending(false)
  }

  if (receipt) {
    return (
      <>
        <Head>
          <title>Message envoyé | Qanoune</title>
          <meta name='robots' content='noindex' />
        </Head>

        <div className='msg_page'>
          <section className='msg_hero is_done'>
            <div className='msg_hero_inner'>
              <LuCheckCircle2 className='msg_done_icon' />
              <h1>Message envoyé</h1>
              <p className='msg_hero_lead'>
                Votre demande a bien été transmise à {fullName}.
              </p>
            </div>
          </section>

          <div className='msg_body'>
            <div className='msg_card'>
              <dl className='msg_recap'>
                <Info label='Référence' value={receipt.reference} />
                <Info label='Destinataire' value={fullName} />
                <Info label='Objet' value={receipt.subject} />
                <Info
                  label='Délai de réponse habituel'
                  value='Sous 24 à 48 h ouvrées'
                />
              </dl>

              <ol className='msg_steps'>
                <Step n={1} title='Accusé de réception'>
                  Un e-mail de confirmation part à l’instant vers {draft.email}.
                </Step>
                <Step n={2} title='Étude par le cabinet'>
                  Le professionnel reçoit votre demande et vos coordonnées.
                </Step>
                <Step n={3} title='Réponse ou proposition de rendez-vous'>
                  Vous recevez sa réponse par e-mail, avec un créneau si un
                  entretien est nécessaire.
                </Step>
              </ol>

              <div className='msg_done_actions'>
                <Link href={profileUrl}>
                  <a className='qa_btn is_primary is_lg'>Revenir au profil</a>
                </Link>
                <Link href='/annuaire'>
                  <a className='qa_btn is_outline is_lg'>
                    Poursuivre ma recherche
                  </a>
                </Link>
              </div>
            </div>

            <p className='qa_note msg_note'>
              si votre besoin est urgent ou mal identifié, l’E-Consultation de
              qualification vous oriente immédiatement vers le cabinet le plus
              adapté.
            </p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Head>
        <title>{`Écrire à ${fullName} | Qanoune`}</title>
        <meta
          name='description'
          content={`Envoyez votre demande écrite à ${fullName}${
            place ? `, ${capitalise(speciality)} à ${place}` : ''
          }. Réponse par la messagerie Qanoune.`}
        />
      </Head>

      <div className='msg_page'>
        <section className='msg_hero'>
          <div className='msg_hero_inner'>
            <Link href={profileUrl}>
              <a className='msg_back'>
                <LuArrowLeft /> Retour au profil
              </a>
            </Link>
            <h1>
              <LuMessageSquare /> Écrire à {fullName}
            </h1>
            <p className='msg_hero_lead'>
              {country && (
                <span className='msg_flag'>
                  <img
                    src={flagSrc(country)}
                    alt={`Drapeau ${country}`}
                    loading='lazy'
                  />
                </span>
              )}
              <span>
                {capitalise(speciality)}
                {place ? ` · ${place}` : ''}
              </span>
            </p>
          </div>
        </section>

        <div className='msg_body'>
          <form className='msg_card' onSubmit={submit}>
            <div className='resa_field'>
              <label className='resa_label' htmlFor='objet'>
                Objet de votre demande
              </label>
              <select
                id='objet'
                className='resa_select'
                value={draft.subject}
                onChange={(e) => set('subject', e.target.value)}
              >
                {MESSAGE_SUBJECTS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>

            <div className='resa_field'>
              <label className='resa_label' htmlFor='msg'>
                Votre message
              </label>
              <textarea
                id='msg'
                className='resa_input msg_textarea'
                rows={7}
                maxLength={MESSAGE_MAX_LENGTH}
                value={draft.body}
                onChange={(e) => set('body', e.target.value)}
                placeholder='Décrivez brièvement votre situation, sans données sensibles inutiles.'
              />
              <p className='msg_count'>
                {bodyLength < MESSAGE_MIN_LENGTH
                  ? `${MESSAGE_MIN_LENGTH} caractères minimum.`
                  : `${bodyLength} caractères.`}
              </p>
            </div>

            <div className='msg_section'>
              <h2>Vos coordonnées</h2>
              <div className='msg_grid'>
                <div className='resa_field'>
                  <label className='resa_label' htmlFor='prenom'>
                    Prénom
                  </label>
                  <input
                    id='prenom'
                    className='resa_input'
                    value={draft.firstName}
                    onChange={(e) => set('firstName', e.target.value)}
                  />
                </div>
                <div className='resa_field'>
                  <label className='resa_label' htmlFor='nom'>
                    Nom
                  </label>
                  <input
                    id='nom'
                    className='resa_input'
                    value={draft.lastName}
                    onChange={(e) => set('lastName', e.target.value)}
                  />
                </div>
                <div className='msg_grid_wide'>
                  <div className='resa_field'>
                    <label className='resa_label' htmlFor='email'>
                      E-mail
                    </label>
                    <input
                      id='email'
                      type='email'
                      className='resa_input'
                      value={draft.email}
                      onChange={(e) => set('email', e.target.value)}
                      placeholder='vous@exemple.com'
                    />
                  </div>
                </div>
                <PaysField
                  value={draft.country}
                  options={countryOptions}
                  onChange={(v) => {
                    set('country', v)
                    set('dialCode', indicatifDe(v))
                    set('city', '')
                  }}
                />
                <VilleField
                  value={draft.city}
                  onChange={(v) => set('city', v)}
                  country={draft.country}
                  cities={cities}
                />
                <div className='msg_grid_wide'>
                  <TelephoneField
                    indicatif={draft.dialCode}
                    onIndicatifChange={(v) => set('dialCode', v)}
                    value={draft.phone}
                    onChange={(v) => set('phone', v)}
                  />
                </div>
              </div>
            </div>

            <label className='msg_consent'>
              <input
                type='checkbox'
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                En envoyant ce message, j’accepte que mes données soient
                transmises à ce professionnel conformément à la{' '}
                <Link href='/confidentialite'>
                  <a target='_blank' rel='noopener noreferrer'>
                    politique de confidentialité
                  </a>
                </Link>
                .
              </span>
            </label>

            {error && <p className='msg_error'>{error}</p>}

            <div className='msg_actions'>
              <button
                type='submit'
                className='qa_btn is_primary is_lg'
                disabled={!valid || sending}
              >
                <LuSend /> {sending ? 'Envoi…' : 'Envoyer le message'}
              </button>
              <span className='msg_secure'>
                <LuShieldCheck /> Messagerie sécurisée Qanoune
              </span>
            </div>
          </form>

          <p className='qa_note msg_note'>
            les échanges passent par Qanoune : vos coordonnées ne sont partagées
            qu’avec le cabinet destinataire.
          </p>
        </div>
      </div>
    </>
  )
}

const Info = ({ label, value }: { label: string; value: string }) => (
  <div className='msg_recap_item'>
    <dt>{label}</dt>
    <dd>{value}</dd>
  </div>
)

const Step = ({
  n,
  title,
  children,
}: {
  n: number
  title: string
  children: React.ReactNode
}) => (
  <li>
    <span className='msg_step_n'>{n}</span>
    <span>
      <strong>{title} — </strong>
      {children}
    </span>
  </li>
)

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const pid = params.pid as string
  try {
    // Staging preview: a demo professional lives in the bundle, not the API.
    if (isDemoMode() && isDemoId(pid)) {
      const demo = findDemo(pid)
      if (!demo) return { notFound: true }
      const { countries, cities } = await api.getCountries()
      return { props: { listing: demo, countries, cities } }
    }
    const [listing, { countries, cities }] = await Promise.all([
      api.getListing(pid),
      api.getCountries(),
    ])
    return { props: { listing, countries, cities } }
  } catch (error) {
    return { notFound: true }
  }
}

Page.getLayout = (page) => <Layout>{page}</Layout>

export default Page
