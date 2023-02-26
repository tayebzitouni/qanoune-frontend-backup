import React from 'react';

const CheckboxLabel = ({ text, handleChange, handleBlur, values, name }) => {
  return (
    <label className='checkbox'>
      <input
        type='checkbox'
        name={name}
        className='checkmark'
        onChange={handleChange}
        onBlur={handleBlur}
        checked={values.acceptTerms}
      />
      <span className='checkmark'></span>
      <span className='label_text'>{text}</span>
    </label>
  );
};

export default CheckboxLabel;
