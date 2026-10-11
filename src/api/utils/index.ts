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

/*
 * `slug` here is the country's display name, not its ISO code — matching
 * how the real backend builds these two lists (backend/src/utils/index.ts):
 * a country's identifier and a city's `country` field are both its French
 * display name there, because that is what the country select's value
 * actually becomes once a form submits it (payment routing, Annuaire search,
 * …). Using the ISO code here instead, as this mock briefly did, made a
 * chosen country never match its own cities under the mock API.
 */
export const flatCountries: FlatCountry[] = countries.map((c) => ({
  slug: c.displayName,
  displayName: c.displayName,
}))

export const flatCities: FlatCity[] = countries
  .map((country: Country) =>
    country.cities.map(
      (city: City): FlatCity => ({
        slug: city.displayName,
        displayName: city.displayName,
        country: country.displayName,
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
