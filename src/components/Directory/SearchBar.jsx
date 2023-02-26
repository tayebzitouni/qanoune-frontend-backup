import React, { useEffect } from 'react'
import { FaSearch } from 'react-icons/fa'

import SearchSelect from './SearchSelect'

const SearchBar = ({
  filters,
  setFilters,
  onFiltersSet,
  countries,
  cities,
  fetchCountries,
  professions,
  skills,
  fetchProfessions,
  classes,
}) => {
  useEffect(() => {
    fetchCountries()
    fetchProfessions()
  }, [])

  const onChange = (values) => {
    setFilters({ ...filters, ...values, page: 0 })
  }
  const handleSubmit = (event) => {
    event.preventDefault()
    setFilters({ ...filters, page: 0 })
    onFiltersSet()
  }

  return (
    <form onSubmit={handleSubmit} className={classes.form}>
      <SearchSelect
        label='Profession'
        name='profession'
        reset='skill'
        wrapperCls={classes.group}
        inputCls={classes.select}
        onChange={onChange}
        items={professions}
        value={filters.profession}
      />
      <SearchSelect
        label='Compétence'
        name='skill'
        wrapperCls={classes.group}
        inputCls={classes.select}
        parent='profession'
        parentValue={filters.profession}
        onChange={onChange}
        items={skills}
        value={filters.skill}
      />
      <SearchSelect
        label='Pays'
        name='country'
        wrapperCls={classes.group}
        inputCls={classes.select}
        onChange={onChange}
        items={countries}
        value={filters.country}
      />
      <SearchSelect
        label='Ville'
        name='city'
        wrapperCls={classes.group}
        inputCls={classes.select}
        parent='country'
        parentValue={filters.country}
        onChange={onChange}
        items={cities}
        value={filters.city}
      />
      <div className={classes.btnWrap}>
        <button type='submit' className='btn_search'>
          <FaSearch />
        </button>
      </div>
    </form>
  )
}

export default SearchBar
