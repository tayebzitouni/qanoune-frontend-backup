import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import countries from 'src/utils/countries';
import qanouneData from 'src/utils/qanouneData';
import { Formik } from 'formik';
import validationSchema from './validationSchema';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/high-res.css';
import { openPopupWidget, CalendlyEventListener } from 'react-calendly';
import { FaArrowDown } from 'react-icons/fa';

const SignupForm = ({
  onRegister,
  onFetchProPlans,
  proPlans,
  onOpenModal,
  registerStatus,
  loading,
  handleScrollDown,
  defaultPlan
}) => {
  const countryOptions = countries.getAllCountries();
  const [regionsCode, setRegionsCode] = React.useState([]);
  const [disabledRegion, setDisabledRegion] = React.useState(true);
  const [plan, setPlan] = React.useState('');
  const [formData, setFormData] = React.useState('');

  const selectedPlanFromDefault = proPlans
    ? proPlans.find((plan) => {
        if (
          (defaultPlan === 'plan-marhaba' && plan.name === 'plan-marhaba') ||
          (defaultPlan === 'plan-oustad' && plan.name === 'plan-oustad') ||
          (defaultPlan === 'plan-suits' && plan.name === 'plan-suits')
        ) {
          return true;
        }
      })
    : null;

  const professions = qanouneData.professions;

  const [errorAlert, setErrorAlert] = useState('');

  const setRegion = (event) => {
    const regions = countries.getRegionsByCountry(event.target.value);
    setRegionsCode(regions);
    setDisabledRegion(false);
  };

  const onEventScheduled = (event) => {
    if (event.data.payload.event === 'calendly.event_scheduled') {
      formData.set('calendlyEvent', event.data.payload.event.uri);
    }
    onRegister(formData);
  };

  const handleCreateAccountClick = async (signupValues) => {
    const choosenPlan = proPlans.find((item) => {
      return item.id === plan;
    });

    let calendlyUrl = '';
    switch (choosenPlan.name) {
      case 'plan-marhaba':
        calendlyUrl = '';
        break;
      case 'plan-oustad':
        calendlyUrl = 'https://calendly.com/qanoune42/30min';
        break;
      case 'plan-suits':
        calendlyUrl = 'https://calendly.com/qanoune42/20min';
        break;
      default:
        calendlyUrl = '';
        break;
    }

    const formData = new FormData();
    formData.set('firstName', signupValues.firstName);
    formData.set('lastName', signupValues.lastName);
    formData.set('profession', signupValues.profession);
    formData.set('email', signupValues.email);
    formData.set('phoneNumber', signupValues.phoneNumber);
    formData.set('phoneFix', signupValues.phoneFix);
    formData.set('sex', signupValues.sex);
    formData.set('countryCode', signupValues.countryCode);
    formData.set('regionCode', signupValues.regionCode);
    formData.set('street', signupValues.street);
    formData.set('planId', signupValues.planId);
    formData.set('cardId', signupValues.cardId);
    formData.set('cardPro', signupValues.cardPro);
    setFormData(formData);

    if (calendlyUrl) {
      await handleClick(calendlyUrl, signupValues);
    } else {
      onRegister(formData);
    }
  };

  const handleClick = async (calendlyUrl, data) => {
    openPopupWidget({
      url: calendlyUrl,
      utm: {
        utmCampaign: 'Spring Sale 2019',
        utmContent: 'Shoe and Shirts',
        utmMedium: 'Ad',
        utmSource: 'Facebook',
        utmTerm: 'Spring'
      },
      prefill: {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        name: `${data.firstName} ${data.lastName}`,
        full_name: `${data.firstName} ${data.lastName}`,
        customAnswers: {}
      },
      pageSettings: {
        backgroundColor: 'ffffff',
        hideEventTypeDetails: true,
        hideLandingPageDetails: true,
        primaryColor: '070f8b',
        textColor: '4d5055'
      }
    });
  };

  useEffect(() => {
    setErrorAlert(null);
    onFetchProPlans({
      type: 'pro',
      orderBy: 'price'
    });
    if (registerStatus) onOpenModal();
    else if (registerStatus === false) {
      setErrorAlert(
        <span className='alert alert-danger error_form'>
          Une erreur s'est produite !
        </span>
      );
    }
  }, [onFetchProPlans, registerStatus, setErrorAlert]);

  const signupInitialValue = {
    firstName: '',
    lastName: '',
    profession: '',
    email: '',
    phoneNumber: '',
    sex: 'homme',
    countryCode: '',
    regionCode: '',
    street: '',
    planId: selectedPlanFromDefault?.id || '0',
    acceptTerms: false
  };

  return (
    <section className='sign_up_area pad_top_100'>
      <div className='container'>
        <div className=''>
          <div className='row'>
            <div className='col-lg-4'>
              <div className='sign_info_content'>
                <h2 className='f_p f_400 f_size_50 mb-30 text-orange'>
                  Bienvenue!
                </h2>
                <h4 className='f_400 f_size_24 l_height40'>
                  <b>Trois plans d'adhésion</b> sont destinés aux professionnels
                  du droit et du chiffre
                </h4>
                <p className='f_p f_400 f_size_14 mt-30'>
                  <span className='text-orange'>*</span> L’inscription est
                  strictement réservée à cette catégorie
                  <br />
                </p>
                <div className='scroll_down' onClick={handleScrollDown}>
                  <div className='arrow_circle'>
                    <FaArrowDown />
                  </div>
                  <h5>Scroll down</h5>
                </div>
              </div>
            </div>
            <div className='sign_info col-lg-8'>
              <div className='login_info'>
                <Formik
                  initialValues={signupInitialValue}
                  validationSchema={validationSchema}
                  enableReinitialize={true}
                  onSubmit={(values) => {
                    handleCreateAccountClick(values);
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
                      className='login-form sign-in-form'
                    >
                      <div className='row'>
                        <div className='col-md-6 col-sm-12 form-group text_box'>
                          <input
                            type='text'
                            className='form-control'
                            id='firstName'
                            name='firstName'
                            placeholder='Prénom'
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={values.firstName}
                          />
                          {errors.firstName && touched.firstName ? (
                            <div className='error_msg_input'>
                              {errors.firstName}
                            </div>
                          ) : null}
                        </div>
                        <div className='col-md-6 col-sm-12 form-group text_box'>
                          <input
                            type='text'
                            className='form-control'
                            id='lastName'
                            name='lastName'
                            placeholder='Nom'
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={values.lastName}
                          />
                          {errors.lastName && touched.lastName ? (
                            <div className='error_msg_input'>
                              {errors.lastName}
                            </div>
                          ) : null}
                        </div>
                        <div className='col-md-6 col-sm-12 form-group text_box'>
                          <div className='switch-field'>
                            <input
                              type='radio'
                              id='homme'
                              name='sex'
                              value='homme'
                              onChange={() => setFieldValue('sex', 'homme')}
                              checked={values.sex === 'homme'}
                            />
                            <label htmlFor='homme'>Homme</label>
                            <input
                              type='radio'
                              id='femme'
                              name='sex'
                              value='femme'
                              onChange={() => setFieldValue('sex', 'femme')}
                              checked={values.sex === 'femme'}
                            />
                            <label htmlFor='femme'>Femme</label>
                          </div>
                        </div>
                        <div className='col-md-6 col-sm-12 form-group text_box'>
                          <select
                            type='text'
                            className='form-control select-css'
                            id='profession'
                            name='profession'
                            defaultValue=''
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={values.profession}
                          >
                            <option value='' disabled>
                              Profession
                            </option>
                            {professions.map((profession, key) => (
                              <option value={profession} key={key}>
                                {profession}
                              </option>
                            ))}
                          </select>
                          {errors.profession && touched.profession ? (
                            <div className='error_msg_input'>
                              {errors.profession}
                            </div>
                          ) : null}
                        </div>
                        <div className='col-md-6 col-sm-6 form-group text_box'>
                          <input
                            type='text'
                            className='form-control'
                            id='email'
                            placeholder='Email'
                            name='email'
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={values.email}
                          />
                          {errors.email && touched.email ? (
                            <div className='error_msg_input'>
                              {errors.email}
                            </div>
                          ) : null}
                        </div>
                        <div className='col-md-6 col-sm-12 '>
                          <PhoneInput
                            className=''
                            name='phoneNumber'
                            placeholder='Téléphone'
                            inputProps={{
                              name: 'phoneNumber'
                            }}
                            preferredCountries={['dz', 'fr', 'tn', 'ma']}
                            onChange={(phone) =>
                              setFieldValue('phoneNumber', phone)
                            }
                            onBlur={handleBlur}
                            value={values.phoneNumber}
                          />
                          {errors.phoneNumber && touched.phoneNumber ? (
                            <div className='error_msg_input'>
                              {errors.phoneNumber}
                            </div>
                          ) : null}
                        </div>
                        <div className='col-md-6 col-sm-6 form-group text_box'>
                          <select
                            type='text'
                            className='form-control select-css'
                            id='countryCode'
                            defaultValue=''
                            name='countryCode'
                            onChange={(e) => {
                              setRegion(e);
                              handleChange(e);
                            }}
                            onBlur={handleBlur}
                            value={values.countryCode}
                          >
                            <option value='' disabled>
                              Pays
                            </option>
                            <option disabled />
                            {countryOptions.map((country) => (
                              <option
                                key={country.shortCode}
                                value={country.shortCode}
                              >
                                {country.name}
                              </option>
                            ))}
                          </select>
                          {errors.countryCode && touched.countryCode ? (
                            <div className='error_msg_input'>
                              {errors.countryCode}
                            </div>
                          ) : null}
                        </div>
                        <div className='col-md-6 col-sm-6 form-group text_box'>
                          <select
                            type='text'
                            className='select-css'
                            id='regionCode'
                            name='regionCode'
                            disabled={disabledRegion}
                            defaultValue=''
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={values.regionCode}
                          >
                            <option value='' disabled>
                              Ville
                            </option>
                            <option disabled />
                            {regionsCode.map((region) => (
                              <option
                                key={region.shortCode}
                                value={region.shortCode}
                              >
                                {region.name}
                              </option>
                            ))}
                          </select>
                          {errors.regionCode && touched.regionCode ? (
                            <div className='error_msg_input'>
                              {errors.regionCode}
                            </div>
                          ) : null}
                        </div>
                        <div className='col-md-12 col-sm-12 form-group text_box'>
                          <input
                            type='text'
                            className='form-control'
                            id='street'
                            placeholder='Adresse'
                            name='street'
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={values.street}
                          />
                          {errors.street && touched.street ? (
                            <div className='error_msg_input'>
                              {errors.street}
                            </div>
                          ) : null}
                        </div>
                        <div className='col-md-12 col-sm-12 form-group text_box'>
                          <select
                            className='form-control select-css'
                            name='planId'
                            defaultValue={selectedPlanFromDefault?.id}
                            onChange={(e) => {
                              setPlan(e.target.value);
                              handleChange(e);
                            }}
                            onBlur={handleBlur}
                            value={values.planId}
                          >
                            <option value='0' disabled>
                              Choisisseez un plan
                            </option>
                            {proPlans && proPlans.length
                              ? proPlans.map((plan) => (
                                  <option value={plan.id} key={plan.id}>
                                    {plan.displayName}{' '}
                                    {plan.price > 0
                                      ? `- ${plan.price} ${plan.currency} (PROMO)`
                                      : ''}
                                  </option>
                                ))
                              : ''}
                          </select>
                          {errors.planId && touched.planId ? (
                            <div className='error_msg_input'>
                              {errors.planId}
                            </div>
                          ) : null}
                        </div>
                        <div className='col-md-12 col-sm-12 form-group text_box'>
                          <div className=' remember'>
                            <label className='checkbox'>
                              <input
                                type='checkbox'
                                name='acceptTerms'
                                className='checkmark'
                                onChange={handleChange}
                                onBlur={handleBlur}
                                checked={values.acceptTerms}
                              />
                              <span className='checkmark'></span>
                              <span className='label_text'>
                                {' '}
                                J'accepte les{' '}
                                <Link to='Conditions'>
                                  {' '}
                                  conditions d'utilisation{' '}
                                </Link>{' '}
                                et
                                <Link to='Terms'>
                                  {' '}
                                  la charte professionnelle{' '}
                                </Link>
                              </span>
                              {errors.acceptTerms && touched.acceptTerms ? (
                                <div className='error_msg_input'>
                                  {errors.acceptTerms}
                                </div>
                              ) : null}
                            </label>
                          </div>
                        </div>
                        <hr />
                        {errorAlert}
                      </div>
                      <div className='text-right '>
                        <button
                          type='submit'
                          disabled={loading}
                          className='btn_three'
                        >
                          {loading
                            ? '<i class="fa fa-spinner fa-spin fa-1x fa-fw"></i><span class="sr-only">Chargement...</span>'
                            : `S'inscrire`}
                        </button>

                        <div className='text-center mt-5 d-flex justify-content-center'>
                          <p>Avez-vous déjà un compte {`? `} </p>
                          {` `}
                          <Link to='/Login' className='ml-2'>
                            {' '}
                            Se connecter{' '}
                          </Link>
                        </div>
                      </div>

                      <CalendlyEventListener
                        onEventScheduled={(e) => onEventScheduled(e)}
                      />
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

export default SignupForm;
