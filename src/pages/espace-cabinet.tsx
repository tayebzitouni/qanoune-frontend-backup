import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import {
  LuArrowRight,
  LuLoader2,
  LuLogIn,
  LuShieldCheck,
  LuUserPlus,
} from 'react-icons/lu'

import { SPACE_NAME } from '@/components/session/audience'
import { signInHref, useSession } from '@/components/session/SessionProvider'

const Page = () => {
  const router = useRouter()
  const { session, loading, signOut } = useSession()
  const accountType = session?.accountType?.toUpperCase() ?? ''
  // A client who followed the wrong link is told so; only a professional (or
  // the team) is sent on from here.
  const isClient = Boolean(session) && accountType === 'CLIENT'

  useEffect(() => {
    if (loading || !session) return
    if (accountType === 'ADMIN') window.location.assign('/admin')
    else if (accountType !== 'CLIENT') router.replace('/espace-pro')
  }, [loading, router, session, accountType])

  return (
    <>
      <Head>
        <title>Espace cabinet | Qanoune</title>
        <meta
          name='description'
          content='Créez votre espace cabinet Qanoune ou connectez-vous à votre compte professionnel.'
        />
      </Head>

      <main className='cabinet_gate'>
        <div className='cabinet_gate_inner'>
          {isClient ? (
            <div className='cabinet_gate_intro' role='alert'>
              <p className='cabinet_gate_eyebrow'>Espace cabinet</p>
              <h1>Cet espace est réservé aux professionnels</h1>
              <p>
                Vous êtes connecté avec un compte client. {SPACE_NAME.PRO} est
                réservé aux cabinets : retrouvez vos rendez-vous et vos
                paiements dans {SPACE_NAME.CLIENT}.
              </p>
              <p>
                <Link href='/mon-espace'>
                  <a className='qa_btn is_primary'>
                    Aller à mon espace <LuArrowRight />
                  </a>
                </Link>{' '}
                <button
                  type='button'
                  className='qa_btn is_outline'
                  onClick={() => signOut()}
                >
                  Me déconnecter
                </button>
              </p>
            </div>
          ) : loading || session ? (
            <div className='cabinet_gate_loading' role='status'>
              <LuLoader2 aria-hidden='true' /> Chargement de votre espace…
            </div>
          ) : (
            <>
              <div className='cabinet_gate_intro'>
                <p className='cabinet_gate_eyebrow'>Espace professionnel</p>
                <h1>Comment souhaitez-vous continuer ?</h1>
                <p>
                  Créez un compte pour référencer votre cabinet, ou
                  connectez-vous pour gérer un espace existant.
                </p>
              </div>

              <div className='cabinet_gate_choices'>
                <article className='cabinet_gate_card is_signup'>
                  <span className='cabinet_gate_icon'>
                    <LuUserPlus aria-hidden='true' />
                  </span>
                  <p className='cabinet_gate_label'>Nouveau sur Qanoune</p>
                  <h2>Créer mon espace cabinet</h2>
                  <p>
                    Complétez votre profil professionnel, choisissez votre plan
                    d’adhésion et suivez les étapes de paiement ou de
                    vérification selon la formule choisie.
                  </p>
                  <ul>
                    <li>
                      <LuShieldCheck /> Profil professionnel vérifiable
                    </li>
                    <li>
                      <LuShieldCheck /> Pays et villes dynamiques
                    </li>
                  </ul>
                  <Link href='/signup'>
                    <a className='qa_btn is_primary is_full'>
                      S’inscrire <LuArrowRight />
                    </a>
                  </Link>
                </article>

                <article className='cabinet_gate_card'>
                  <span className='cabinet_gate_icon'>
                    <LuLogIn aria-hidden='true' />
                  </span>
                  <p className='cabinet_gate_label'>Déjà membre</p>
                  <h2>Accéder à mon espace</h2>
                  <p>
                    Connectez-vous avec votre compte professionnel pour gérer
                    votre profil, votre plan et les informations du cabinet.
                  </p>
                  <ul>
                    <li>
                      <LuShieldCheck /> Agenda, messages et statistiques réels
                    </li>
                    <li>
                      <LuShieldCheck /> Documents, abonnement et paiements
                    </li>
                  </ul>
                  <Link href={signInHref('/espace-pro')}>
                    <a className='qa_btn is_outline is_full'>
                      Se connecter <LuArrowRight />
                    </a>
                  </Link>
                  <p className='cabinet_gate_help'>
                    <Link href='/forgot'>
                      <a>Mot de passe oublié ?</a>
                    </Link>
                  </p>
                </article>
              </div>

              <ol className='cabinet_gate_steps' aria-label='Comment ça marche'>
                <li>
                  <strong>1. Inscription</strong>
                  <span>
                    Votre profil, votre plan et vos pièces justificatives.
                  </span>
                </li>
                <li>
                  <strong>2. Validation</strong>
                  <span>
                    L’équipe Qanoune vérifie vos documents avant publication.
                  </span>
                </li>
                <li>
                  <strong>3. Mise en ligne</strong>
                  <span>
                    Votre fiche apparaît dans l’Annuaire et votre espace est
                    actif.
                  </span>
                </li>
              </ol>
            </>
          )}
        </div>
      </main>
    </>
  )
}

export default Page
