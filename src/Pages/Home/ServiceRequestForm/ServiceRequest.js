import React, { useEffect } from 'react';
import { Formik } from 'formik';
import qanouneData from 'src/utils/qanouneData.js';
import countries from 'src/utils/countries';
import validationSchema from './validationSchema';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/high-res.css';

const ServiceRequest = ({
  onSendServiceRequest,
  serviceRequestStatus,
  onOpenModal,
  loading
}) => {
  const countryOptions = countries.getAllCountries();
  const professions = qanouneData.professions;

  const handleSendRequestClick = serviceRequestValues => {
    onSendServiceRequest(serviceRequestValues);
  };

  const serviceRequestInitialValue = {
    firstName: '',
    lastName: '',
    profession: '',
    countryCode: '',
    email: '',
    phone: '',
    object: '',
    message: ''
  };

  useEffect(() => {
    if (serviceRequestStatus) onOpenModal();
  }, [onSendServiceRequest, serviceRequestStatus]);

  return (
    <div className="container">
      <div className={`subscribe_form_info`}>
        <div className="text-center">
          <h2 className="f_600 f_size_30 l_height30 t_color3 mb_20">
            Demandez nous un service
          </h2>
          <p className="l_height30 t_color3 mb_50">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit ut aliquam,
            purus sit
          </p>
        </div>

        {/* <form
          action="#"
          className="get_quote_form request_form row text-center"
        > */}
        <Formik
          initialValues={serviceRequestInitialValue}
          validationSchema={validationSchema}
          onSubmit={values => {
            handleSendRequestClick(values);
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
              className="get_quote_form request_form row text-center"
            >
              <div className="col-md-6 form-group">
                <input
                  type="text"
                  className="form-control"
                  id="firstName"
                  name="firstName"
                  placeholder="Nom"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.firstName}
                />
                {errors.firstName && touched.firstName ? (
                  <div className="error_msg_input">{errors.firstName}</div>
                ) : null}
              </div>
              <div className="col-md-6 form-group">
                <input
                  type="text"
                  className="form-control"
                  id="lastName"
                  name="lastName"
                  placeholder="Prénom"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.lastName}
                />
                {errors.lastName && touched.lastName ? (
                  <div className="error_msg_input">{errors.lastName}</div>
                ) : null}
              </div>
              <div className="col-md-6 form-group">
                <select
                  type="text"
                  className="form-control select-css"
                  id="profession"
                  name="profession"
                  defaultValue="0"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.profession}
                >
                  <option disabled value="0">
                    Profession
                  </option>
                  {professions.map((profession, key) => (
                    <option value={profession} key={key}>
                      {profession}
                    </option>
                  ))}
                </select>
                {errors.profession && touched.profession ? (
                  <div className="error_msg_input">{errors.profession}</div>
                ) : null}
              </div>
              <div className="col-md-6 form-group">
                <select
                  type="text"
                  className="form-control select-css"
                  id="countryCode"
                  name="countryCode"
                  defaultValue="0"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.countryCode}
                >
                  <option value="0" disabled>
                    Pays
                  </option>
                  <option disabled />
                  {countryOptions.map(country => (
                    <option key={country.shortCode} value={country.shortCode}>
                      {country.name}
                    </option>
                  ))}
                </select>
                {errors.countryCode && touched.countryCode ? (
                  <div className="error_msg_input">{errors.countryCode}</div>
                ) : null}
              </div>
              <div className="col-md-6 form-group">
                <input
                  type="text"
                  className="form-control"
                  id="email"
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
              <div className="col-md-6 form-group">
                <PhoneInput
                  className="form-control"
                  country={'dz'}
                  id="phone"
                  name="phone"
                  placeholder="Téléphone"
                  inputProps={{
                    name: 'phone'
                  }}
                  preferredCountries={['dz', 'fr', 'tn', 'ma']}
                  onChange={phone => setFieldValue('phone', phone)}
                  onBlur={handleBlur}
                  value={values.phone}
                />
                {errors.phone && touched.phone ? (
                  <div className="error_msg_input">{errors.phone}</div>
                ) : null}

                {/* <input
                  type="text"
                  className="form-control"
                  id="phone"
                  placeholder="Télephone"
                  name="phone"
                  defaultValue=""
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.phone}
                />
                {errors.phone && touched.phone ? (
                  <div className="error_msg_input">{errors.phone}</div>
                ) : null} */}
              </div>
              <div className="col-md-12 form-group">
                <input
                  type="text"
                  className="form-control"
                  id="object"
                  placeholder="Objet"
                  name="object"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.object}
                />
                {errors.object && touched.object ? (
                  <div className="error_msg_input">{errors.object}</div>
                ) : null}
              </div>
              <div className="col-md-12 form-group">
                <textarea
                  className="form-control message"
                  placeholder="Message"
                  id="message"
                  name="message"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.message}
                ></textarea>
                {errors.message && touched.message ? (
                  <div className="error_msg_input">{errors.message}</div>
                ) : null}
              </div>
              <div className="col-md-12 form-group text-right">
                <button
                  type="submit"
                  className="btn_hover btn_four mt_40"
                  // disabled={loading}
                >
                  Envoyer
                </button>
              </div>
            </form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default ServiceRequest;
