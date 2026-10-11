import React from 'react'
import { TextLoop } from 'react-text-loop-next'

import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'
import DirectorySearchBar from '@/components/Directory/SearchBar'

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  skills: FlatSkill[]
}

const searchClasses = {
  form: 'ac_search',
  group: 'ac_search_field',
  select: 'ac_search_select',
  btnWrap: 'ac_search_btn_wrap',
}

const HomeHero = (props: Props) => (
  <section className='ac_hero' id='home_search_banner'>
    <div className='ac_hero_inner'>
      <h1 className='ac_h1'>
        Cabinet Juridique Digital{' '}
        <span className='ac_hl'>
          <span>Accès pour tous</span>
        </span>
      </h1>
      <p className='ac_lead'>
        Toutes vos démarches <strong>100 % en ligne</strong>, sans vous
        déplacer.
      </p>
      <div className='ac_loop'>
        <span>Trouvez en ligne</span>
        <TextLoop className='ac_loop_word'>
          <span>Avocat</span>
          <span>Huissier</span>
          <span>Notaire</span>
          <span>E-Comptable</span>
        </TextLoop>
        <span>dont vous avez besoin</span>
      </div>
      <div className='ac_search_shell'>
        <DirectorySearchBar
          countries={props.countries}
          cities={props.cities}
          professions={props.professions}
          skills={props.skills}
          classes={searchClasses}
        />
      </div>
    </div>
  </section>
)

export default HomeHero
