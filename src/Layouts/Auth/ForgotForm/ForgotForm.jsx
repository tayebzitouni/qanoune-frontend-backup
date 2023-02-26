import { Formik } from 'formik'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { FaArrowLeft, FaSpinner } from 'react-icons/fa'

import validationSchema from './validationSchema'

const ForgotForm = ({
  onForgotPassword,
  onOpenModal,
  forgotPasswordStatus,
  loading,
}) => {
  const [errorAlert, setErrorAlert] = useState('')

  const router = useRouter()
  const { status } = router.query

  const handleForgot = (loginValues) => {
    onForgotPassword(loginValues)
  }

  useEffect(() => {
    if (status) {
      setErrorAlert(
        <span className='alert alert-danger error_form'>
          Une erreur s&apos;est produite !
        </span>,
      )
    }

    if (forgotPasswordStatus === 'success') {
      setErrorAlert('')
      onOpenModal()
    } else if (forgotPasswordStatus === 'failed') {
      setErrorAlert(
        <span className='alert alert-danger error_form'>
          Votre email n&apos;est pas valide.
        </span>,
      )
    }
  }, [onForgotPassword, forgotPasswordStatus, onOpenModal, status])

  const loginInitialValue = {
    email: '',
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
                <Formik
                  initialValues={loginInitialValue}
                  validationSchema={validationSchema}
                  onSubmit={(values) => {
                    handleForgot(values)
                  }}
                >
                  {({
                    values,
                    errors,
                    touched,
                    handleChange,
                    handleBlur,
                    handleSubmit,
                  }) => (
                    <form
                      onSubmit={handleSubmit}
                      className='login-form sign-in-form'
                    >
                      <div className='form-group text_box'>
                        <label className='f_p text_c f_400'>Email</label>
                        <input
                          type='text'
                          placeholder='Email'
                          name='email'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.email}
                        />
                        {errors.email && touched.email ? (
                          <div className='error_msg_input'>{errors.email}</div>
                        ) : null}
                      </div>

                      {errorAlert}
                      <div className='text-right'>
                        <button
                          type='submit'
                          className='btn_three'
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <FaSpinner fa-spin fa-1x fa-fw />
                              <span class='sr-only'>Chargement...</span>
                            </>
                          ) : (
                            'Envoyer'
                          )}
                        </button>
                      </div>
                      <div className='text-center mt-5 d-flex justify-content-center'>
                        <p>Vous n&apos;avez pas encore de compte? </p>
                        <Link href='/signup'>
                          <a className='ml-2'>&nbsp; Inscrivez-vous</a>
                        </Link>
                      </div>
                    </form>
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
