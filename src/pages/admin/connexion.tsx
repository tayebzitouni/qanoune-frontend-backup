import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'

import LvRoot from '@/components/Lv/LvRoot'
import { Button, Notice } from '@/components/Lv/ui'
import { useReturnTo, useSession } from '@/components/session/SessionProvider'

/** Where each kind of account belongs once signed in. */
const HOME: Record<string, string> = {
  ADMIN: '/admin',
  PRO: '/espace-pro',
  CLIENT: '/mon-espace',
}

const Page = () => {
  const router = useRouter()
  const { session, loading, signIn } = useSession()
  const returnTo = useReturnTo('')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const destination = (accountType: string): string => {
    // A return path is only honoured for the space it belongs to; an admin
    // link must not carry a cabinet into the back-office.
    if (returnTo && accountType === 'ADMIN' && returnTo.startsWith('/admin')) {
      return returnTo
    }
    return HOME[accountType] ?? '/'
  }

  // Already signed in: go where this account belongs.
  useEffect(() => {
    if (!loading && session) router.replace(destination(session.accountType))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, session])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const fresh = await signIn(email.trim(), password)
      router.replace(destination(fresh.accountType))
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <>
      <Head>
        <title>Connexion | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>
      <LvRoot>
        <div className='bg-qanoune-banner grid min-h-screen place-items-center px-4 py-10'>
          <div className='w-full max-w-md'>
            <Link href='/'>
              <a className='mb-6 block text-center text-2xl font-semibold text-primary-foreground'>
                Qanoune<span className='text-gold'>.</span>
              </a>
            </Link>
            <form
              onSubmit={submit}
              className='qanoune-form p-6 shadow-lift md:p-8'
            >
              <h1 className='text-xl font-semibold text-primary-deep'>
                Connexion
              </h1>
              <p className='mt-1 text-sm text-muted-foreground'>
                Accès réservé à l’équipe Qanoune et aux cabinets partenaires.
              </p>

              {error && (
                <div className='mt-4'>
                  <Notice tone='error'>{error}</Notice>
                </div>
              )}

              <label className='mt-5 block text-sm'>
                Adresse e-mail
                <input
                  required
                  type='email'
                  autoComplete='email'
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className='mt-1 h-11 w-full rounded-md px-3'
                />
              </label>
              <label className='mt-3 block text-sm'>
                Mot de passe
                <input
                  required
                  type='password'
                  autoComplete='current-password'
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className='mt-1 h-11 w-full rounded-md px-3'
                />
              </label>
              <Link href='/forgot'>
                <a className='mt-2 inline-block text-sm font-medium text-primary hover:underline'>
                  Mot de passe oublié ?
                </a>
              </Link>
              <Button type='submit' disabled={busy} className='mt-6 w-full'>
                {busy ? 'Connexion…' : 'Se connecter'}
              </Button>
              <p className='mt-4 text-center text-xs text-muted-foreground'>
                Vous êtes client ?{' '}
                <Link href='/login'>
                  <a className='text-primary hover:underline'>
                    Accéder à l’espace client
                  </a>
                </Link>
              </p>
            </form>
          </div>
        </div>
      </LvRoot>
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
