import { useRouter } from 'next/router'
import { useState } from 'react'
import { FaSearch } from 'react-icons/fa'

import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'
import { ListingSearch } from '@/api/models/listing'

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

  const handleSubmit = (event: any) => {
    const full = { ...query, ...filters, page: 1 }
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
    <form onSubmit={handleSubmit} className={classes.form}>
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
      <SelectField
        label='Pays'
        name='country'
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
