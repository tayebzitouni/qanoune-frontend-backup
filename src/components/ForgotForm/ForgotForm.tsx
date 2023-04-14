import { Field, Form, Formik } from 'formik'
import Link from 'next/link'
import { useState } from 'react'
import { FaArrowLeft, FaSpinner } from 'react-icons/fa'

import { Reset } from '@/api/models/auth'

import validationSchema from './validationSchema'

type Props = {
  requestReset: (creds: Reset) => Promise<void>
}

const ForgotForm = (props: Props) => {
  const { requestReset } = props
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)

  const handleSubmit = async (creds: Reset) => {
    setLoading(true)
    setSuccess('')
    setError('')
    try {
      setLoading(true)
      await requestReset(creds)
      setSuccess('Requête envoyée')
    } catch (error) {
      console.error(error);
      setError(`Une erreur s'est produite`)
    }
    setLoading(false)
  }


  const initial: Reset = {
    email: ''
  }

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
                  <span className='alert alert-danger error_form'>
                    {error}
                  </span>
                )}
                {success && (
                  <span className='alert alert-success error_form'>
                    {success}
                  </span>
                )}
                <Formik
                  initialValues={initial}
                  validationSchema={validationSchema}
                  onSubmit={async (values) => {
                    handleSubmit(values)
                  }}
                >
                  {({
                    values,
                    errors,
                    touched,
                  }) => (
                    <Form
                      className='login-form sign-in-form'
                    >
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

                      <div className='text-right'>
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
                            'Envoyer'
                          )}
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ForgotForm
