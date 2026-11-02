import { Field, Form, Formik } from 'formik'
import Link from 'next/link'
import { useState } from 'react'
import React from 'react'
import { FaSpinner } from 'react-icons/fa'

import { Creds } from '@/api/models/auth'
import { Audience } from '@/components/session/audience'

import validationSchema from './validationSchema'

type Props = {
  login: (payload: Creds) => Promise<void>
  /** Which space this sign-in is for; changes the heading and the sign-up hint. */
  audience?: Audience | null
  /** A message from the page (a refused sign-in), shown like a form error. */
  notice?: string
  /**
   * Where a person without an account opens one, when the page that sent them
   * here needs an account (writing to a cabinet): the sign-up form, which brings
   * them back.
   */
  signupHref?: string
}

const LoginForm = (props: Props) => {
  const { login, audience = null, notice = '', signupHref } = props
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)

  const handleSubmit = async (creds: Creds) => {
    setLoading(true)
    setError('')
    try {
      await login(creds)
    } catch (error) {
      console.error(error)
      // Prefer what the caller says went wrong — "email ou mot de passe
      // incorrect" is actionable, "une erreur s'est produite" is not.
      setError(
        error instanceof Error && error.message
          ? error.message
          : `Une erreur s'est produite`,
      )
    }
    setLoading(false)
  }

  const initial: Creds = {
    password: '',
    email: '',
  }

  return (
    <section className='sign_in_area sec_pad'>
      <div className='container'>
        <div className=''>
          <div className='row'>
            <div className='sign_info col-lg-7 m-auto'>
              <div className='login_info'>
                <h2 className='f_p f_600 f_size_24 t_color3 mb_40'>
                  {audience === 'PRO'
                    ? 'Se connecter à l’espace cabinet'
                    : audience === 'CLIENT'
                      ? 'Se connecter à mon espace'
                      : 'Se connecter'}
                </h2>
                {(error || notice) && (
                  <span className='alert alert-danger error_form' role='alert'>
                    {error || notice}
                  </span>
                )}
                <Formik
                  initialValues={initial}
                  validationSchema={validationSchema}
                  onSubmit={async (values) => {
                    handleSubmit(values)
                  }}
                >
                  {({ values, errors, touched }) => (
                    <Form className='login-form sign-in-form'>
                      <div className='form-group text_box'>
                        <label className='f_p text_c f_400'>Email</label>
                        <Field
                          type='text'
                          placeholder='Email'
                          name='email'
                          value={values.email}
                        />
                        {errors.email && touched.email ? (
                          <div className='error_msg_input'>{errors.email}</div>
                        ) : null}
                      </div>
                      <div className='form-group text_box'>
                        <label className='f_p text_c f_400'>Mot de passe</label>
                        <Field
                          type='password'
                          name='password'
                          value={values.password}
                        />
                        {errors.password && touched.password ? (
                          <div className='error_msg_input'>
                            {errors.password}
                          </div>
                        ) : null}
                      </div>
                      <div className='d-flex'>
                        <button
                          type='submit'
                          className='btn_three'
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <FaSpinner />
                              <span className='sr-only'>Chargement...</span>
                            </>
                          ) : (
                            'Se connecter'
                          )}
                        </button>
                        <div className='forgotten-password'>
                          <Link href='/forgot'>Mot de passe oublié ?</Link>
                        </div>
                      </div>

                      {signupHref ? (
                        <div className='text-center mt-5'>
                          <span>Pas encore de compte ? </span>
                          <Link href={signupHref}>
                            <a>Créez-le en une minute</a>
                          </Link>
                        </div>
                      ) : audience === 'CLIENT' ? (
                        <div className='text-center mt-5'>
                          <span>
                            Votre espace est créé lors de votre première
                            réservation.{' '}
                          </span>
                          <Link href='/reservation'>
                            <a>Réserver une consultation</a>
                          </Link>
                          <p className='mt-3 mb-0'>
                            Vous êtes un cabinet ?{' '}
                            <Link href='/espace-cabinet'>
                              <a>Accédez à l’espace cabinet</a>
                            </Link>
                          </p>
                        </div>
                      ) : (
                        <div className='text-center mt-5 d-flex justify-content-center'>
                          <span>Vous êtes un cabinet sans compte ? </span>
                          <Link href='/espace-cabinet'>
                            <a className='ml-2'>&nbsp; Inscrivez-vous</a>
                          </Link>
                        </div>
                      )}
                    </Form>
                  )}
                </Formik>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
export default LoginForm
