import React from 'react'
import { FaReceipt } from 'react-icons/fa'

const Description = ({ description }) => {
  return (
    <>
      <div className='job_info account_info'>
        <div className='sec_title text-center'>
          <div className='info_head'>
            <FaReceipt />
            <h6 className='f_p f_600 f_size_18 t_color3'>Description</h6>
          </div>
          <div>
            <br />
            <p>{description}</p>
          </div>
        </div>
      </div>
    </>
  )
}
export default Description
