import { Field, Form, Formik } from 'formik'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { FaArrowLeft, FaSpinner } from 'react-icons/fa'
import * as Yup from 'yup'

import { Reset, ResetWithCode } from '@/api/models/auth'

import validationSchema from './validationSchema'

type Props = {
  requestReset: (creds: Reset) => Promise<void>
  resetWithCode: (payload: ResetWithCode) => Promise<void>
}

type Step = 'email' | 'code' | 'done'

// The server allows one message a minute per address.
const RESEND_SECONDS = 60

const codeSchema = Yup.object().shape({
  code: Yup.string()
    .transform((value) => String(value ?? '').replace(/[\s-]/g, ''))
    .matches(/^\d{6}$/, 'Saisissez les 6 chiffres reçus par e-mail'),
  newPassword: Yup.string()
    .required('Ce champ est requis')
    .min(8, 'Au moins 8 caractères')
    .matches(/[a-zA-Z]/, 'Au moins une lettre')
    .matches(/[0-9]/, 'Au moins un chiffre'),
  confirmPassword: Yup.string()
    .required('Ce champ est requis')
    .oneOf([Yup.ref('newPassword')], 'Les mots de passe ne correspondent pas'),
})

/**
 * Forgot password, in two steps: the address, then the six-digit code from the
 * message together with the new password. The link in the same message still
 * works for anyone who would rather click.
 */
const ForgotForm = (props: Props) => {
  const { requestReset, resetWithCode } = props
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>('')
  const [note, setNote] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [resendIn, setResendIn] = useState(0)

  useEffect(() => {
    if (resendIn <= 0) return undefined
    const timer = window.setTimeout(() => setResendIn(resendIn - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  const sendCode = async (address: string) => {
    setLoading(true)
    setError('')
    setNote('')
    try {
      await requestReset({ email: address })
      setEmail(address)
      setStep('code')
      setResendIn(RESEND_SECONDS)
    } catch (caught) {
      setError(
        caught instanceof Error && caught.message
          ? caught.message
          : "Une erreur s'est produite",
      )
    }
    setLoading(false)
  }

  const resend = async () => {
    if (resendIn > 0 || loading) return
    setLoading(true)
    setError('')
    setNote('')
    try {
      await requestReset({ email })
      setNote('Un nouveau code vient d’être envoyé.')
      setResendIn(RESEND_SECONDS)
    } catch (caught) {
      setError(
        caught instanceof Error && caught.message
          ? caught.message
          : "Une erreur s'est produite",
      )
    }
    setLoading(false)
  }

  const changePassword = async (values: {
    code: string
    newPassword: string
    confirmPassword: string
  }) => {
    setLoading(true)
    setError('')
    setNote('')
    try {
      await resetWithCode({
        email,
        code: values.code.replace(/[\s-]/g, ''),
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      })
      setStep('done')
    } catch (caught) {
      setError(
        caught instanceof Error && caught.message
          ? caught.message
          : "Une erreur s'est produite",
      )
    }
    setLoading(false)
  }

  const spinner = (
    <>
      <FaSpinner />
      <span className='sr-only'>Chargement...</span>
    </>
  )

  return (
    <section className='sign_in_area sec_pad'>
      <div className='container'>
        <div className=''>
          <div className='row'>
            <div className='sign_info col-lg-7 m-auto'>
              <div className='login_info'>
                <Link href='/login'>
                  <a>
                    <FaArrowLeft /> Retour
                  </a>
                </Link>
                <h2 className='f_p f_600 f_size_24 t_color3 mb_40 mt-3'>
                  Mot de passe oublié
                </h2>
                {error && (
                  <span className='alert alert-danger error_form' role='alert'>
                    {error}
                  </span>
                )}
                {note && (
                  <span className='alert alert-success error_form'>{note}</span>
                )}

                {step === 'email' && (
                  <Formik
                    initialValues={{ email: '' } as Reset}
                    validationSchema={validationSchema}
                    onSubmit={async (values) => {
                      await sendCode(values.email.trim())
                    }}
                  >
                    {({ values, errors, touched }) => (
                      <Form className='login-form sign-in-form'>
                        <div className='form-group text_box'>
                          <label
                            className='f_p text_c f_400'
                            htmlFor='forgot_email'
                          >
                            Email
                          </label>
                          <Field
                            id='forgot_email'
                            type='text'
                            placeholder='Email'
                            name='email'
                            value={values.email}
                          />
                          {errors.email && touched.email ? (
                            <div className='error_msg_input'>
                              {errors.email}
                            </div>
                          ) : null}
                        </div>

                        <div className='text-right'>
                          <button
                            type='submit'
                            className='btn_three'
                            disabled={loading}
                          >
                            {loading ? spinner : 'Envoyer'}
                          </button>
                        </div>
                        <div className='text-center mt-5 d-flex justify-content-center'>
                          <span>Vous n&apos;avez pas encore de compte? </span>
                          <Link href='/signup'>
                            <a className='ml-2'>&nbsp; Inscrivez-vous</a>
                          </Link>
                        </div>
                      </Form>
                    )}
                  </Formik>
                )}

                {step === 'code' && (
                  <>
                    <p className='mb-4'>
                      Si un compte existe pour <strong>{email}</strong>, un code
                      à 6 chiffres vient de lui être envoyé. Saisissez-le avec
                      votre nouveau mot de passe, ou cliquez sur le bouton du
                      message.
                    </p>
                    <Formik
                      initialValues={{
                        code: '',
                        newPassword: '',
                        confirmPassword: '',
                      }}
                      validationSchema={codeSchema}
                      onSubmit={async (values) => {
                        await changePassword(values)
                      }}
                    >
                      {({ values, errors, touched }) => (
                        <Form className='login-form sign-in-form'>
                          <div className='form-group text_box'>
                            <label
                              className='f_p text_c f_400'
                              htmlFor='forgot_code'
                            >
                              Code à 6 chiffres
                            </label>
                            <Field
                              id='forgot_code'
                              type='text'
                              name='code'
                              inputMode='numeric'
                              autoComplete='one-time-code'
                              maxLength={8}
                              placeholder='123456'
                              value={values.code}
                            />
                            {errors.code && touched.code ? (
                              <div className='error_msg_input'>
                                {errors.code}
                              </div>
                            ) : null}
                          </div>
                          <div className='form-group text_box'>
                            <label
                              className='f_p text_c f_400'
                              htmlFor='forgot_password'
                            >
                              Nouveau mot de passe
                            </label>
                            <Field
                              id='forgot_password'
                              type='password'
                              name='newPassword'
                              autoComplete='new-password'
                              value={values.newPassword}
                            />
                            {errors.newPassword && touched.newPassword ? (
                              <div className='error_msg_input'>
                                {errors.newPassword}
                              </div>
                            ) : null}
                          </div>
                          <div className='form-group text_box'>
                            <label
                              className='f_p text_c f_400'
                              htmlFor='forgot_confirm'
                            >
                              Confirmation
                            </label>
                            <Field
                              id='forgot_confirm'
                              type='password'
                              name='confirmPassword'
                              autoComplete='new-password'
                              value={values.confirmPassword}
                            />
                            {errors.confirmPassword &&
                            touched.confirmPassword ? (
                              <div className='error_msg_input'>
                                {errors.confirmPassword}
                              </div>
                            ) : null}
                          </div>

                          <div className='d-flex justify-content-between align-items-center'>
                            <button
                              type='button'
                              className='btn btn-link p-0'
                              onClick={resend}
                              disabled={resendIn > 0 || loading}
                            >
                              {resendIn > 0
                                ? `Renvoyer le code (${resendIn} s)`
                                : 'Renvoyer le code'}
                            </button>
                            <button
                              type='submit'
                              className='btn_three'
                              disabled={loading}
                            >
                              {loading ? spinner : 'Changer le mot de passe'}
                            </button>
                          </div>
                        </Form>
                      )}
                    </Formik>
                  </>
                )}

                {step === 'done' && (
                  <>
                    <span className='alert alert-success error_form'>
                      Votre mot de passe a été changé avec succès !
                    </span>
                    <div className='text-right mt-4'>
                      <Link href='/login'>
                        <a className='btn_three'>Se connecter</a>
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ForgotForm
