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

import { signInHref, useSession } from '@/components/session/SessionProvider'

const Page = () => {
  const router = useRouter()
  const { session, loading } = useSession()

  useEffect(() => {
    if (!loading && session) router.replace('/espace-pro')
  }, [loading, router, session])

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
          {loading || session ? (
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
                  <Link href={signInHref('/espace-pro')}>
                    <a className='qa_btn is_outline is_full'>
                      Se connecter <LuArrowRight />
                    </a>
                  </Link>
                </article>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  )
}

export default Page
