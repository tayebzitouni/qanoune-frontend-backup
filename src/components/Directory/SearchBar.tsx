import { ParsedUrlQueryInput } from 'querystring'

import { useRouter } from 'next/router'
import { FormEvent, useState } from 'react'
import React from 'react'
import { FaSearch } from 'react-icons/fa'

import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'
import { ListingSearch } from '@/api/models/listing'

import { hasSkillFilter } from '../Annuaire/skillRule'
import SelectField from '../SelectField'

type SearchClasses = {
  form?: string
  group?: string
  select?: string
  btnWrap?: string
}

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  skills: FlatSkill[]
  classes?: SearchClasses
}

const SearchBar = (props: Props) => {
  const { countries, cities, professions, skills, classes } = props

  const router = useRouter()
  const { query } = router

  const initFilters = {}
  for (const key of ['speciality', 'skill', 'country', 'city']) {
    if (key in query) {
      initFilters[key] = query[key]
    }
  }
  const [filters, setFilters] = useState<ListingSearch>(initFilters)

  const showSkill = hasSkillFilter(filters?.speciality)

  const handleSubmit = (event: FormEvent) => {
    const full: ParsedUrlQueryInput = { ...query, ...filters, page: 1 }
    // A competence chosen before switching to a profession that has none
    // (or left in the URL) must not reach the Annuaire.
    if (!showSkill) delete full.skill
    event.preventDefault()
    router.push({
      pathname: '/annuaire',
      query: full,
    })
  }

  const onChange = (data: ListingSearch) => {
    setFilters({ ...filters, ...data })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={showSkill ? classes.form : `${classes.form} is_noskill`}
    >
      <SelectField
        label='Profession'
        name='speciality'
        reset='skill'
        wrapperCls={classes.group}
        inputCls={classes.select}
        onChange={onChange}
        items={professions}
        value={filters?.speciality || ''}
      />
      {showSkill && (
        <SelectField
          label='Compétence'
          name='skill'
          wrapperCls={classes.group}
          inputCls={classes.select}
          parent='speciality'
          parentValue={filters?.speciality}
          onChange={onChange}
          items={skills}
          value={filters?.skill || ''}
        />
      )}
      <SelectField
        label='Pays'
        name='country'
        reset='city'
        wrapperCls={classes.group}
        inputCls={classes.select}
        onChange={onChange}
        items={countries}
        value={filters?.country || ''}
      />
      <SelectField
        label='Ville'
        name='city'
        wrapperCls={classes.group}
        inputCls={classes.select}
        parent='country'
        parentValue={filters?.country}
        onChange={onChange}
        items={cities}
        value={filters?.city || ''}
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
