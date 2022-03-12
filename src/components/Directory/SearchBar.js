import React, { useEffect } from 'react'
import { Formik } from 'formik'
import { FaSearch } from 'react-icons/fa'

const SearchBar = ({
  filters,
  setFilters,
  onFiltersSet,
  countries,
  fetchCountries,
  professions,
  fetchProfessions,
  classes,
}) => {
  useEffect(() => {
    fetchCountries()
    fetchProfessions()
  }, [])

  const matchedCountry = countries.find(
    (x) => x.displayName === filters.country,
  )
  const cities = matchedCountry ? matchedCountry.cities : []
  const matchedProfession = professions.find(
    (x) => x.name === filters.profession,
  )
  const skills = matchedProfession ? matchedProfession.skills : []
  const onProfessionChanged = (profession) => {
    setFilters({ ...filters, profession, skill: '', page: 0 })
  }
  const onSkillChanged = (skill) => {
    setFilters({ ...filters, skill, page: 0 })
  }
  const onCountryChanged = (country) => {
    setFilters({ ...filters, country, city: '', page: 0 })
  }
  const onCityChanged = (city) => {
    setFilters({ ...filters, city, page: 0 })
  }
  const initVals = { ...filters }

  return (
    <Formik
      initialValues={initVals}
      onSubmit={(values) => {
        setFilters({ ...values, page: 0 })
        onFiltersSet()
      }}
    >
      {({ values, handleChange, handleBlur, handleSubmit }) => (
        <form onSubmit={handleSubmit} className={classes.form}>
          <div className={classes.group}>
            <select
              type='text'
              className={classes.select}
              id='profession'
              name='profession'
              onChange={(e) => {
                handleChange(e)
                onProfessionChanged(e.target.value)
              }}
              onBlur={handleBlur}
              value={values.profession}
            >
              <option value='' disabled hidden>
                Profession
              </option>
              <option value=''>Toutes</option>
              {professions.map((profession, key) => (
                <option value={profession.name} key={key}>
                  {profession.displayName}
                </option>
              ))}
            </select>
          </div>
          <div className={classes.group}>
            <select
              type='text'
              className={classes.select}
              id='skill'
              name='skill'
              onChange={(e) => {
                handleChange(e)
                onSkillChanged(e.target.value)
              }}
              onBlur={handleBlur}
              value={values.skill}
            >
              <option value='' disabled hidden>
                Compétence
              </option>
              <option value=''>Toutes</option>
              {skills.map((skill, key) => (
                <option key={key} value={skill.name}>
                  {skill.displayName}
                </option>
              ))}
            </select>
          </div>
          <div className={classes.group}>
            <select
              type='text'
              className={classes.select}
              id='country'
              name='country'
              onChange={(e) => {
                handleChange(e)
                onCountryChanged(e.target.value)
              }}
              onBlur={handleBlur}
              value={values.country}
            >
              <option value='' disabled hidden>
                Pays
              </option>
              <option value=''>Tout</option>
              {countries.map((country) => (
                <option key={country.shortCode} value={country.displayName}>
                  {country.displayName}
                </option>
              ))}
            </select>
          </div>
          <div className={classes.group}>
            <select
              type='text'
              className={classes.select}
              id='city'
              name='city'
              onChange={(e) => {
                handleChange(e)
                onCityChanged(e.target.value)
              }}
              onBlur={handleBlur}
              value={values.city}
            >
              <option value='' disabled hidden>
                Ville
              </option>
              <option value=''>Toutes</option>
              {cities.map((city) => (
                <option key={city.shortCode} value={city.displayName}>
                  {city.displayName}
                </option>
              ))}
            </select>
          </div>
          <div className={classes.btnWrap}>
            <button type='submit' className='btn_search'>
              <FaSearch />
            </button>
          </div>
        </form>
      )}
    </Formik>
  )
}

export default SearchBar
