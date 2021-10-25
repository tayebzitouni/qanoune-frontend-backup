import React, { useState, useEffect } from 'react';
import {Link} from 'react-router-dom'
import { Formik } from 'formik';
import validationSchema from './validationSchema';

const ResetForm = ({
  onResetPassword,
  onOpenModal,
  resetPasswordStatus,
  loading,
  resetToken,
  user
}) => {
  const handleResetPassword = (resetData) => {
    onResetPassword({ resetToken, ...resetData });
  };
  const [errorAlert, setErrorAlert] = useState('');
  

  useEffect(() => {
    if (resetPasswordStatus) {
      onOpenModal();
    }
    if (resetPasswordStatus === false) {
      setErrorAlert(
        <span className="alert alert-danger error_form">
          Une erreur s'est produite !
        </span>
      );
    }
  }, [onResetPassword, resetToken, resetPasswordStatus]);

  const loginInitialValue = {
    password: '',
    passwordConfirm: ''
  };

  return (
    <section className="sign_in_area sec_pad">
      <div className="container">
        <div className="sign_info">
          <div className="row">
            <div className="col-lg-5">
              <div className="sign_info_content color_dark">
                <h2 className="f_p f_400 f_size_30 mb-30">
                  Nouveau de mot de passe
                </h2>
                <h3 className="f_400 f_size_20 mb-30">
                  Votre mot de passe doit contenir :
                </h3>
                <ul className="list-unstyled mb-0">
                  <li>
                    <i className="ti-check"></i> Au moins un 6 caractères
                  </li>
                  <li>
                    <i className="ti-check"></i> Au moins un numéro (0-9)
                  </li>
                  <li>
                    <i className="ti-check"></i> Au moins une lettre majuscule
                    (A-Z)
                  </li>
                </ul>
              </div>
            </div>
            <div className="col-lg-6 col-md-12 col-sm-12 m_0_center">
              <div className="login_info">
                {/* <h2 className="f_p f_600 f_size_24 t_color3 mb_40">Se connecter</h2> */}
                <Formik
                  initialValues={loginInitialValue}
                  validationSchema={validationSchema}
                  onSubmit={values => {
                    handleResetPassword(values);
                  }}
                >
                  {({
                    values,
                    errors,
                    touched,
                    handleChange,
                    handleBlur,
                    handleSubmit,
                    setFieldValue
                  }) => (
                    <form
                      onSubmit={handleSubmit}
                      className="login-form sign-in-form"
                    >
                      <div className="form-group text_box">
                        <label className="f_p text_c f_400">
                          Nouveau Mot de passe
                        </label>
                        <input
                          type="password"
                          placeholder="******"
                          name="password"
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.password}
                        />
                        {errors.password && touched.password ? (
                          <div className="error_msg_input">
                            {errors.password}
                          </div>
                        ) : null}
                      </div>
                      <div className="form-group text_box">
                        <label className="f_p text_c f_400">Confirmation</label>
                        <input
                          type="password"
                          placeholder="******"
                          name="passwordConfirm"
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.passwordConfirm}
                        />
                        {errors.passwordConfirm && touched.passwordConfirm ? (
                          <div className="error_msg_input">
                            {errors.passwordConfirm}
                          </div>
                        ) : null}
                      </div>
                      {errorAlert}
                      <div className="text-right">
                        <button type="submit" className="btn_three">
                          Confirmer
                        </button>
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
  );
};
export default ResetForm;