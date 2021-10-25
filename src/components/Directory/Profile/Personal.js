import React, { useEffect, useRef } from 'react';

const Professional = props => {
  let { fullName, email, phone, onIncrementPhoneClick, accountId } = props;

  // const [show, setShow] = useEffect(false);
  const phoneRef = useRef(null)
  const [display, setDisplay] = React.useState(false);
  const handleShowPhone = (event) => {
    setDisplay(true);
    phoneRef.current.scrollIntoView();  
  };
  return (
    <>
      <div className="info_head first">
        <i className="ti-user"></i>
        <h6 className="f_p f_600 f_size_18 t_color3">
          Informations personnelles
        </h6>
      </div>
      <div className="row">
        <div className="col-md-6 info_item">
          <p>Nom Complet</p>
          <h6>{fullName} </h6>
        </div>
        <div className="col-md-6 info_item">
          <p>Email</p>
          <h6>{email} </h6>
        </div>
        <div className="col-md-6 info_item" ref={phoneRef}>
          <p>Numéro Téléphone</p>
          {display ? (
            <h6>{phone}</h6>
          ) : (
            <a
              href="#"
              onClick={e => {
                handleShowPhone(e);
                onIncrementPhoneClick(accountId);
              }}
            >
              Afficher le numéro
            </a>
          )}
        </div>
      </div>
    </>
  );
};
export default Professional;
