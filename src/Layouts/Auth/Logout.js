import React, { useEffect } from 'react'
import { useRouter } from 'next/router'

const Logout = () => {
  const router = useRouter()
  useEffect(() => {
    localStorage.removeItem('auth')
    router.push('/')
  }, [navigate])

  return <div className='body_wrapper blue_background'>Logout</div>
}

export default Logout
