import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const Logout = () => {
  const navigate = useNavigate()
  useEffect(() => {
    localStorage.removeItem('auth')
    navigate('/')
  }, [navigate])

  return <div className='body_wrapper blue_background'>Logout</div>
}

export default Logout
