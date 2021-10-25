import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Formik } from 'formik';
import validationSchema from './validationSchema';
import queryString from 'query-string';

const LoginForm = ({
  onLogin,
  onOpenModal,
  loginStatus,
  loading,
  token,
  user
}) => {
  const [errorAlert, setErrorAlert] = useState('');

  let location = useLocation();
  var parsed = queryString.parse(location.search);
  const { status, error } = parsed;

  const DASHBOARD_URL =
    process.env.REACT_APP_DASH_URL || 'https://qanoune-dash.herokuapp.com';

  const handleLogin = loginValues => {
    onLogin(loginValues);
  };

  useEffect(() => {
    if (status) {
      setErrorAlert(
        <span className="alert alert-danger error_form">
          Une erreur s'est produite !
        </span>
      );
    }

    if (token && loginStatus) {
      const auth = {
        user: user,
        token: token,
        isAuth: true
      };

      localStorage.setItem('auth', JSON.stringify(auth));
      setErrorAlert('');
      window.location.assign(`${DASHBOARD_URL}/user/login/${auth.token}`);
    } else if (loginStatus === false) {
      setErrorAlert(
        <span className="alert alert-danger error_form">
          Votre email ou/et mot de passe n'est pas valide.
        </span>
      );
    }
  }, [onLogin, loginStatus, token, user]);

  const loginInitialValue = {
    password: '',
    email: ''
  };

  return (
    <section className="sign_in_area sec_pad">
      <div className="container">
        <div className="">
          <div className="row">
            <div className="col-lg-5 d-none">
              <div className="sign_info_content">
                {/* <h3 className="f_p f_600 f_size_24 t_color3 mb_40">
                  Se Connecter
                </h3> */}
                <h2 className="f_p f_400 f_size_30 mb-30">
                  Bienvenue chez Qanoune votre partenaire juridique.
                </h2>
                <ul className="list-unstyled mb-0">
                  <li>
                    <i className="ti-check"></i> Premium Access to all Products
                  </li>
                  <li>
                    <i className="ti-check"></i> Free Testing Tools
                  </li>
                  <li>
                    <i className="ti-check"></i> Unlimited User Accounts
                  </li>
                </ul>

                <Link to="Signup" className="btn_three sign_btn_transparent">
                  S'inscrire
                </Link>
              </div>
            </div>
            <div className="sign_info col-lg-7 m-auto">
              <div className="login_info">
                <h2 className="f_p f_600 f_size_24 t_color3 mb_40">
                  Se connecter
                </h2>
                <Formik
                  initialValues={loginInitialValue}
                  validationSchema={validationSchema}
                  onSubmit={values => {
                    handleLogin(values);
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
                      <div className="form-group text_box">
                        <label className="f_p text_c f_400">Mot de passe</label>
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
                      <div className="row">
                        <div className="col-md-6 col-sm-6 form-group text_box">
                          <div className=" remember">
                            <label className="checkbox">
                              <input
                                type="checkbox"
                                name="acceptTerms"
                                className="checkmark"
                              />
                              <span className="checkmark"></span>
                              <span className="label_text">
                                Rester connecté
                              </span>
                            </label>
                          </div>
                        </div>
                        <div className="col-md-6 col-sm-6 text-right">
                          <div className="forgotten-password">
                            <Link to="/Forgot">Mot de passe oublié ?</Link>
                          </div>
                        </div>
                      </div>
                      {errorAlert}
                      <div className="text-right">
                        <button type="submit" className="btn_three">
                          Se connecter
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
export default LoginForm;
