import { Field, Form, Formik } from 'formik'
import { useState } from 'react'
import { FaCheck, FaSpinner } from 'react-icons/fa'

import { NewPassword } from '@/api/models/auth'

import validationSchema from './validationSchema'

type Props = {
  token: string
  validate: (payload: NewPassword) => Promise<void>
}

const ResetForm = (props: Props) => {
  const { token, validate } = props

  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)

  const handleSubmit = async (values: NewPassword) => {
    setLoading(true)
    setSuccess('')
    setError('')
    try {
      await validate(values)
      setSuccess('Votre mot de passe a été changé avec succès!')
    } catch (error) {
      console.error(error);
      setError(`Une erreur s'est produite`)
    }
    setLoading(false)
  }
  const initial: NewPassword = {
    token,
    newPassword: '',
    confirmPassword: '',
  }

  return (
    <section className='sign_in_area sec_pad'>
      <div className='container'>
        <div className='sign_info'>
          <div className='row'>
            <div className='col-lg-5'>
              <div className='sign_info_content color_dark'>
                <h2 className='f_p f_400 f_size_30 mb-30'>
                  Nouveau de mot de passe
                </h2>
                <h3 className='f_400 f_size_20 mb-30'>
                  Votre mot de passe doit contenir :
                </h3>
                <ul className='list-unstyled mb-0'>
                  <li>
                    <FaCheck /> Au moins un 6 caractères
                  </li>
                  <li>
                    <FaCheck /> Au moins un numéro (0-9)
                  </li>
                  <li>
                    <FaCheck /> Au moins une lettre majuscule (A-Z)
                  </li>
                </ul>
              </div>
            </div>
            <div className='col-lg-6 col-md-12 col-sm-12 m_0_center'>
              <div className='login_info'>
                <h2 className='f_p f_600 f_size_24 t_color3 mb_40'>
                  Mot de passe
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
                    await handleSubmit(values)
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
                        <label className='f_p text_c f_400'>
                          Nouveau Mot de passe
                        </label>
                        <Field
                          type='password'
                          name='newPassword'
                          value={values.newPassword}
                        />
                        {errors.newPassword && touched.newPassword ? (
                          <div className='error_msg_input'>
                            {errors.newPassword}
                          </div>
                        ) : null}
                      </div>
                      <div className='form-group text_box'>
                        <label className='f_p text_c f_400'>Confirmation</label>
                        <Field
                          type='password'
                          name='confirmPassword'
                          value={values.confirmPassword}
                        />
                        {errors.confirmPassword && touched.confirmPassword ? (
                          <div className='error_msg_input'>
                            {errors.confirmPassword}
                          </div>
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
                            'Confirmer'
                          )}
                        </button>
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
export default ResetForm
