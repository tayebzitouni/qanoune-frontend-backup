import React, { useRef } from 'react'
import { FaUser } from 'react-icons/fa'

const Professional = (props) => {
  let { fullName, email, phone, incrementPhoneClick, accountId } = props

  const phoneRef = useRef(null)
  const [display, setDisplay] = React.useState(false)
  const handleShowPhone = () => {
    setDisplay(true)
    phoneRef.current.scrollIntoView()
  }
  return (
    <>
      <div className='info_head first'>
        <h6 className='f_p f_600 f_size_18 t_color3'>
          <FaUser />
          &nbsp; Informations personnelles
        </h6>
      </div>
      <div className='row'>
        <div className='col-md-6 info_item'>
          <p>Nom Complet</p>
          <h6>{fullName} </h6>
        </div>
        <div className='col-md-6 info_item'>
          <p>Email</p>
          <h6>{email} </h6>
        </div>
        <div className='col-md-6 info_item' ref={phoneRef}>
          <p>Numéro Téléphone</p>
          {display ? (
            <h6>{phone}</h6>
          ) : (
            <button
              onClick={(e) => {
                handleShowPhone(e)
                incrementPhoneClick(accountId)
              }}
            >
              Afficher le numéro
            </button>
          )}
        </div>
      </div>
    </>
  )
}
export default Professional
