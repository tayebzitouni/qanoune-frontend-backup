import React, { useMemo, useState } from 'react'
import { LuArrowRight, LuSearch } from 'react-icons/lu'

import {
  CONTRACT_MODELS,
  contractDzdPrice,
  contractLanguageCode,
} from '@/components/Contractek/data'
import { PAYS_COUVERTS } from '@/components/EServices/data'
import { flagSrc } from '@/components/Qanoune/countryFlag'

import SectionBanner, { BannerTag, toggleIn } from './SectionBanner'
import { matchesText } from './text'

const CATEGORIES = ['Entreprise', 'Travail', 'Immobilier', 'Particulier']

const TAGS: BannerTag[] = [
  ...CATEGORIES.map((category) => ({ key: category, label: category })),
  ...PAYS_COUVERTS.map((country) => ({
    key: country,
    title: country,
    label: <img src={flagSrc(country)} alt='' />,
  })),
]

/**
 * The model catalogue as the design draws it: the blue band with its search and
 * its category and country tags, then the cards. The tags and the search narrow
 * the list, as in the design. The Contratèque is not open yet, so LawAssis only
 * shows it behind the « bientôt disponible » veil (ComingSoon makes it
 * unreachable): nothing here opens an order.
 */
const ContractCatalogue = () => {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<string[]>([])

  const shown = useMemo(() => {
    const categories = active.filter((tag) => CATEGORIES.includes(tag))
    const countries = active.filter((tag) => !CATEGORIES.includes(tag))
    return CONTRACT_MODELS.filter(
      (model) =>
        matchesText(
          `${model.title} ${model.summary} ${model.category}`,
          query,
        ) &&
        (!categories.length || categories.includes(model.category)) &&
        (!countries.length ||
          countries.some((country) => model.countries.includes(country))),
    )
  }, [query, active])

  return (
    <div className='la_catalogue'>
      <SectionBanner
        title={
          <>
            Contratèque&nbsp;: <b>modèles d’actes</b>
          </>
        }
        description='Des modèles d’actes personnalisables par pays, avec audit et relecture par un conseiller.'
        query={query}
        onQuery={setQuery}
        placeholder='Rechercher un modèle par sujet ou mot clé'
        tags={TAGS}
        active={active}
        onToggle={(key) => setActive((current) => toggleIn(current, key))}
      />

      <div className='la_lib_inner la_lib_list'>
        <p className='la_lib_count' aria-live='polite'>
          {shown.length} modèle(s) d’acte disponible(s)
        </p>

        <div className='ct_grid'>
          {shown.map((model) => (
            <article className='ct_card' key={model.slug}>
              <div className='ct_card_top'>
                <span>{model.category}</span>
                <span className='ct_card_flags'>
                  {model.countries.map((country) => (
                    <img src={flagSrc(country)} alt='' key={country} />
                  ))}
                </span>
              </div>
              <h3>{model.title}</h3>
              <p>{model.summary}</p>
              <div className='ct_price_row'>
                <span className='ct_price'>
                  <strong>{model.price} €</strong>
                  <small>
                    ≈ {contractDzdPrice(model.price).toLocaleString('fr-FR')}{' '}
                    DZD
                  </small>
                </span>
                <span className='ct_languages'>
                  {model.languages.map(contractLanguageCode).join(' / ')}
                </span>
              </div>
              <div className='ct_card_actions'>
                <span className='qa_btn is_primary is_full'>
                  Personnaliser <LuArrowRight />
                </span>
                <span className='ct_audit'>
                  <LuSearch />
                </span>
              </div>
            </article>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className='la_lib_empty'>
            Aucun modèle ne correspond à ces critères.
          </p>
        ) : null}
      </div>
    </div>
  )
}

export default ContractCatalogue
