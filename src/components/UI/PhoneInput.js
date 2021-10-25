import React, { Component } from 'react';

const PhoneInput = ({
  placeholder,
  name,
  handleChange,
  handleBlur,
  value,
  indicative,
}) => {
  return (
    <div className="phone_input">
      <input
        type="text"
        placeholder={placeholder}
        name={name}
        onChange={handleChange}
        onBlur={handleBlur}
        value={value}
      />
      <span>{indicative}</span>
    </div>
  );
};

export default PhoneInput;
