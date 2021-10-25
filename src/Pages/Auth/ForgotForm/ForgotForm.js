import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Formik } from 'formik';
import validationSchema from './validationSchema';
import queryString from 'query-string';

const ForgotForm = ({
  onForgotPassword,
  onOpenModal,
  forgotPasswordStatus,
  loading,
}) => {
  const [errorAlert, setErrorAlert] = useState('');

  let location = useLocation();
  var parsed = queryString.parse(location.search);
  const { status, error } = parsed;

  const DASHBOARD_URL =
    process.env.REACT_APP_DASH_URL || 'https://dashboard.qanoune.com';

  const handleForgot = loginValues => {
    onForgotPassword(loginValues);
  };

  useEffect(() => {
    if (status) {
      setErrorAlert(
        <span className="alert alert-danger error_form">
          Une erreur s'est produite !
        </span>
      );
    }

    if (forgotPasswordStatus === 'success') {
      // const auth = {
      //   user: user,
      //   token: token,
      //   isAuth: true
      // };

      // localStorage.setItem('auth', JSON.stringify(auth));
      setErrorAlert('');
      // window.location.assign(`${DASHBOARD_URL}/user/login/${auth.token}`);
      onOpenModal();
    } else if (forgotPasswordStatus === 'failed') {
      setErrorAlert(
        <span className="alert alert-danger error_form">
          Votre email n'est pas valide.
        </span>
      );
    }
  }, [onForgotPassword, forgotPasswordStatus]);

  const loginInitialValue = {
    email: ''
  };

  return (
    <section className="sign_in_area sec_pad">
      <div className="container">
        <div className="">
          <div className="row">
            <div className="sign_info col-lg-7 m-auto">
              <div className="login_info">
                <Link to="/Login">
                  <i className="ti-arrow-left"></i> Retour
                </Link>
                <h2 className="f_p f_600 f_size_24 t_color3 mb_40 mt-3">
                  Mot de passe oublié
                </h2>
                <Formik
                  initialValues={loginInitialValue}
                  validationSchema={validationSchema}
                  onSubmit={values => {
                    handleForgot(values);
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
                        <label className="f_p text_c f_400">Email</label>
                        <input
                          type="text"
                          placeholder="Email"
                          name="email"
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.email}
                        />
                        {errors.email && touched.email ? (
                          <div className="error_msg_input">{errors.email}</div>
                        ) : null}
                      </div>

                      {errorAlert}
                      <div className="text-right">
                        <button
                          type="submit"
                          className="btn_three"
                          disabled={loading}
                        >
                          {loading
                            ? '<i class="fa fa-spinner fa-spin fa-1x fa-fw"></i><span class="sr-only">Chargement...</span>'
                            : 'Envoyer'}
                        </button>
                      </div>
                      <div className="text-center mt-5 d-flex justify-content-center">
                        <p>Vous n'avez pas encore de compte {`? `} </p>
                        {` `}
                        <Link to="/Signup" className="ml-2">
                          {' '}
                          S'inscrire{' '}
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
  );
};
export default ForgotForm;
