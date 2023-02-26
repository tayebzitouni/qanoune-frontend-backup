import React from 'react'
import { FaArrowLeft, FaSearch } from 'react-icons/fa'

const MainServiceItem = ({ icon, text }) => {
  return (
    <div className='col-lg-4 col-md-6 col-sm-12 mb-5'>
      <div className='main_service_item_container'>
        <div className='main_service_item'>
          <span className='main_service_item_icon'>
            <FaSearch />
          </span>
          <div className='main_service_item_content'>{text}</div>
        </div>
      </div>
    </div>
  )
}

export default MainServiceItem
