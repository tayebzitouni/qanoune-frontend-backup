import React, { Component } from 'react';
import Modal from 'react-responsive-modal';

const CheckboxLabel = ({
  text,
  handleChange,
  handleBlur,
  values,
  errors,
  name,
}) => {
  return (
    <label className="checkbox">
      <input
        type="checkbox"
        name={name}
        className="checkmark"
        onChange={handleChange}
        onBlur={handleBlur}
        checked={values.acceptTerms}
      />
      <span className="checkmark"></span>
      <span className="label_text">{text}</span>
    </label>
  );
};

export default CheckboxLabel;
