import React, { Component } from 'react';

const Preloader = () => (
  <div id="preloader" className="container_loeader">
    <div className="flex">
      <div className="loader"></div>
    </div>
    <div className="load-text">Chargement...</div>
  </div>
);

export default Preloader;
