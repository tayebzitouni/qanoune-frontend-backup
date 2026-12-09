import Head from 'next/head'
import Link from 'next/link'
import { GetServerSideProps } from 'next/types'
import React, { useEffect, useState } from 'react'
import {
  LuArrowLeft,
  LuCheckCircle2,
  LuMessageSquare,
  LuSend,
  LuShieldCheck,
} from 'react-icons/lu'

import api from '@/api'
import AccountAPI, { AccountError } from '@/api/account.api'
import Specialities from '@/api/enums/specialities.enum'
import MessageAPI, { MessageError } from '@/api/message.api'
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
import { canMessage, clientSignupHref } from '@/components/Annuaire/messaging'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import EmailCodeForm from '@/components/Registration/EmailCodeForm'
import GoogleSignInButton, {
  googleSignInAvailable,
} from '@/components/session/GoogleSignInButton'
import {
  GOOGLE_SIGNIN_FALLBACK,
  signInHref,
  useSession,
} from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'
import { capitalise } from '@/utils'

/*
 * Écrire à un professionnel.
 *
 * Messaging requires a signed-in account (login, client sign-up, or Google).
 * Guests are asked to connect or create an account and come back here.
 * Only cabinets with messaging (Access / Access Plus / Suits) receive messages.
 */

const honorificFor = (speciality: Specialities): string =>
  speciality === Specialities.AVOCAT ? 'Maître ' : ''

type Props = {
  listing: Listing
}

/** Where the person's own messages are listed, by the kind of account they have. */
const inboxHref = (accountType?: string): string =>
  (accountType ?? '').toUpperCase() === 'PRO'
    ? '/espace-pro?section=messages'
    : '/mon-espace?section=messages'

const Page = ({ listing }: Props) => {
  const { session, loading, signOut, signInWithGoogle } = useSession()
  const { id, firstName, lastName, speciality, addresses } = listing

  const address = addresses?.[0]
  const country = address?.country ?? ''
  const place = [address?.city, country].filter(Boolean).join(', ')
  const fullName = capitalise(
    `${honorificFor(speciality)}${lastName} ${firstName}`,
  )
  const profileUrl = `/annuaire/${id}`
  const returnTo = `/message/${id}`
  const hasMessaging = canMessage(listing.plan)

  const [draft, setDraft] = useState<MessageDraft>({
    subject: MESSAGE_SUBJECTS[0],
    body: '',
  })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [googleError, setGoogleError] = useState('')
  const [receipt, setReceipt] = useState<MessageReceipt | null>(null)
  // Whether the signed-in person has confirmed their e-mail address: a reply goes
  // there, so a message needs it. Null while it is being asked.
  const [confirmed, setConfirmed] = useState<boolean | null>(null)
  const [codeNote, setCodeNote] = useState('')

  const bodyLength = draft.body.trim().length
  const valid =
    bodyLength >= MESSAGE_MIN_LENGTH && bodyLength <= MESSAGE_MAX_LENGTH
  const accountType = (session?.accountType ?? '').toUpperCase()
  const mayWrite = ['CLIENT', 'PRO', 'ADMIN'].includes(accountType)

  useEffect(() => {
    if (!session) {
      setConfirmed(null)
      return
    }
    // The administrator is the team's own account: nothing to confirm.
    if (accountType === 'ADMIN') {
      setConfirmed(true)
      return
    }
    AccountAPI.isEmailConfirmed().then(setConfirmed)
  }, [session, accountType])

  const sendCode = async () => {
    setCodeNote('')
    try {
      await AccountAPI.sendEmailConfirmation()
      setCodeNote(
        'Un code vient d’être envoyé à ' +
          (session?.email ?? 'votre adresse') +
          '.',
      )
    } catch (caught) {
      setCodeNote(
        caught instanceof AccountError
          ? caught.message
          : 'Le message n’a pas pu être envoyé.',
      )
    }
  }

  const continueWithGoogle = async (credential: string) => {
    setGoogleError('')
    try {
      await signInWithGoogle(credential)
    } catch (caught) {
      setGoogleError(
        caught instanceof Error && caught.message
          ? caught.message
          : GOOGLE_SIGNIN_FALLBACK,
      )
    }
  }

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

  /* ---------------------------------------------------- an Access cabinet */

  if (!hasMessaging) {
    return (
      <>
        <Head>
          <title>{`Messagerie | ${fullName} | Qanoune`}</title>
          <meta name='robots' content='noindex' />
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
                <LuMessageSquare /> {fullName}
              </h1>
            </div>
          </section>
          <div className='msg_body'>
            <div className='msg_card'>
              <p>
                Ce cabinet ne reçoit pas de messages par la messagerie Qanoune.
                Une E-Consultation de 30 minutes avec un juriste Qanoune
                qualifie votre problématique et vous oriente vers le bon
                professionnel.
              </p>
              <div className='msg_done_actions'>
                <Link href='/reservation'>
                  <a className='qa_btn is_primary is_lg'>
                    Réserver une E-Consultation
                  </a>
                </Link>
                <Link href='/annuaire'>
                  <a className='qa_btn is_outline is_lg'>Retour à l’annuaire</a>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </>
    )
  }

  /* -------------------------------------------------------- the confirmation */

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
                Votre message a bien été transmis à {fullName}.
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
                  Un e-mail de confirmation part à l’instant vers{' '}
                  {session?.email}.
                </Step>
                <Step n={2} title='Étude par le cabinet'>
                  Le professionnel reçoit votre message : il apparaît dans son
                  espace.
                </Step>
                <Step n={3} title='Réponse ou proposition de rendez-vous'>
                  Vous recevez sa réponse par e-mail, avec un créneau si un
                  entretien est nécessaire. Votre message reste dans votre
                  espace, sous « Messages ».
                </Step>
              </ol>

              <div className='msg_done_actions'>
                {session && (
                  <Link href={inboxHref(session.accountType)}>
                    <a className='qa_btn is_primary is_lg'>Voir mes messages</a>
                  </Link>
                )}
                <Link href={profileUrl}>
                  <a className='qa_btn is_outline is_lg'>Revenir au profil</a>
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

  /* ------------------------------------------------------------ the form */

  return (
    <>
      <Head>
        <title>{`Écrire à ${fullName} | Qanoune`}</title>
        <meta
          name='description'
          content={`Envoyez votre message à ${fullName}${
            place ? `, ${capitalise(speciality)} à ${place}` : ''
          }. Réponse par la messagerie Qanoune.`}
        />
        <meta name='robots' content='noindex' />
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
          {loading ? (
            <div className='msg_card'>
              <p className='msg_count'>Un instant…</p>
            </div>
          ) : !session ? (
            <div className='msg_card'>
              <p className='msg_from'>
                Pour écrire à {fullName}, connectez-vous ou créez un compte
                (gratuit). Vous revenez ensuite sur cette page pour envoyer
                votre message.
              </p>

              <div className='msg_done_actions'>
                <Link href={signInHref(returnTo)}>
                  <a className='qa_btn is_primary is_lg'>Me connecter</a>
                </Link>
                <Link href={clientSignupHref(returnTo)}>
                  <a className='qa_btn is_outline is_lg'>Créer mon compte</a>
                </Link>
              </div>

              {googleSignInAvailable && (
                <div className='gs_or'>
                  <span>ou</span>
                  <GoogleSignInButton
                    text='continue_with'
                    onCredential={continueWithGoogle}
                  />
                </div>
              )}

              {googleError && <p className='msg_error'>{googleError}</p>}

              {googleSignInAvailable && (
                <p className='msg_count'>
                  Google crée aussi un compte client si vous n’en avez pas
                  encore.
                </p>
              )}
            </div>
          ) : !mayWrite ? (
            <div className='msg_card'>
              <p>Ce compte ne peut pas écrire à un cabinet.</p>
            </div>
          ) : confirmed === null ? (
            <div className='msg_card'>
              <p className='msg_count'>Un instant…</p>
            </div>
          ) : confirmed === false ? (
            <div className='msg_card'>
              <p>
                Confirmez votre adresse e-mail pour écrire à ce cabinet : sa
                réponse vous parviendra à <strong>{session.email}</strong>.
              </p>
              <div className='msg_actions'>
                <button
                  type='button'
                  className='qa_btn is_outline'
                  onClick={sendCode}
                >
                  Recevoir un code
                </button>
              </div>
              {codeNote && <p className='msg_count'>{codeNote}</p>}
              <EmailCodeForm onConfirmed={() => setConfirmed(true)} />
            </div>
          ) : (
            <form className='msg_card' onSubmit={submit}>
              <p className='msg_from'>
                Vous écrivez en tant que{' '}
                <strong>
                  {capitalise(`${session.firstName} ${session.lastName}`)}
                </strong>{' '}
                ({session.email}).{' '}
                <button
                  type='button'
                  className='msg_link'
                  onClick={async () => {
                    await signOut()
                  }}
                >
                  Ce n’est pas vous ?
                </button>
              </p>

              <div className='resa_field'>
                <label className='resa_label' htmlFor='objet'>
                  Objet de votre message
                </label>
                <select
                  id='objet'
                  className='resa_select'
                  value={draft.subject}
                  onChange={(e) =>
                    setDraft((current) => ({
                      ...current,
                      subject: e.target.value,
                    }))
                  }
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
                  onChange={(e) =>
                    setDraft((current) => ({
                      ...current,
                      body: e.target.value,
                    }))
                  }
                  placeholder='Décrivez brièvement votre situation, sans données sensibles inutiles.'
                />
                <p className='msg_count'>
                  {bodyLength < MESSAGE_MIN_LENGTH
                    ? `${MESSAGE_MIN_LENGTH} caractères minimum.`
                    : `${bodyLength} caractères.`}
                </p>
              </div>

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

              <p className='msg_count'>
                En envoyant ce message, vous acceptez que votre nom, votre
                e-mail et votre téléphone soient transmis à ce professionnel,
                conformément à la{' '}
                <Link href='/confidentialite'>
                  <a target='_blank' rel='noopener noreferrer'>
                    politique de confidentialité
                  </a>
                </Link>
                .
              </p>
            </form>
          )}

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
      return { props: { listing: demo } }
    }
    const listing = await api.getListing(pid)
    return { props: { listing } }
  } catch (error) {
    return { notFound: true }
  }
}

Page.getLayout = (page) => <Layout>{page}</Layout>

export default Page
