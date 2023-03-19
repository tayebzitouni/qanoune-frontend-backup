import jobs from './professions'
import countries from './qCountries'
import {
  Country,
  FlatCity,
  City,
  Profession,
  FlatSkill,
  FlatCountry,
  FlatProfession,
} from '../models/common'
import { Skill } from '../models/skill'


export const flatCountries: FlatCountry[] = countries.map((c) => ({
  slug: c.slug,
  displayName: c.displayName,
}))

export const flatCities: FlatCity[] = countries
  .map((country: Country) =>
    country.cities.map(
      (city: City): FlatCity => ({
        slug: city.slug,
        displayName: city.displayName,
        country: country.slug,
      }),
    ),
  )
  .reduce((acc, cur) => acc.concat(cur))

export const flatProfessions: FlatProfession[] = jobs.map((c) => ({
  slug: c.slug,
  displayName: c.displayName,
}))

export const flatSkills: FlatSkill[] = jobs
  .map((profession: Profession) =>
    profession.skills.map(
      (skill: Skill): FlatSkill => ({
        slug: skill.slug,
        displayName: skill.displayName,
        speciality: profession.slug,
      }),
    ),
  )
  .reduce((acc, cur) => acc.concat(cur))
