import React, { useState, useEffect } from 'react'
import { Formik } from 'formik'
import professions from 'src/utils/professions'
import { FaSearch } from 'react-icons/fa'

const SearchBar = ({
  filters,
  setFilters,
  onFiltersSet,
  countries,
  fetchCountries,
  classes,
}) => {
  const [skills, setSkills] = useState([])
  const [regions, setRegions] = useState([])

  useEffect(() => {
    fetchCountries()
  }, [])
  const onProfessionChanged = (e) => {
    const match = professions.find((x) => x.name === e.target.value)
    if (match) {
      setSkills(match.skills)
    } else setSkills([])
  }
  const onCountryChanged = (e) => {
    const match = countries.find((x) => x.displayName === e.target.value)
    if (match) {
      setRegions(match.regions)
    } else setRegions([])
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
                onProfessionChanged(e)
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
              onChange={handleChange}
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
                onCountryChanged(e)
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
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.region}
            >
              <option value='' disabled hidden>
                Ville
              </option>
              <option value=''>Toutes</option>
              {regions.map((region) => (
                <option key={region.shortCode} value={region.displayName}>
                  {region.displayName}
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
