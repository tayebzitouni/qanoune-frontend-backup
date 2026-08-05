import { Field, Form, Formik } from 'formik'
import Link from 'next/link'
import { useState } from 'react'
import React from 'react'
import { FaSpinner } from 'react-icons/fa'

import { Creds } from '@/api/models/auth'

import validationSchema from './validationSchema'

type Props = {
  login: (payload: Creds) => Promise<void>
}

const LoginForm = (props: Props) => {
  const { login } = props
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
                  Se connecter
                </h2>
                {error && (
                  <span className='alert alert-danger error_form'>{error}</span>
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

                      <div className='text-center mt-5 d-flex justify-content-center'>
                        <span>Vous n&apos;avez pas encore de compte? </span>
                        <Link href='/signup'>
                          <a className='ml-2'>&nbsp; Inscrivez-vous</a>
                        </Link>
                      </div>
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
