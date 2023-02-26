import React from 'react'

import SearchBar from './SearchBar'

const DirectorySearchBar = (props) => {
  const classes = {
    form: 'row search_form text-center',
    group: 'form-group',
    select: 'form-control select-css',
    btnWrap: 'btn-small-flex',
  }
  return (
    <section className='directory_area'>
      <div className='text-center'>
        <div className='breadcrumb_content text-center'>
          <SearchBar {...props} classes={classes} />
        </div>
      </div>
    </section>
  )
}

export default DirectorySearchBar
