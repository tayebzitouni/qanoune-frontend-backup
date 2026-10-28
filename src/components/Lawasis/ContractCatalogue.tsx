import React from 'react'
import { LuArrowRight, LuSearch } from 'react-icons/lu'

import {
  CONTRACT_MODELS,
  contractDzdPrice,
  contractLanguageCode,
} from '@/components/Contractek/data'
import { flagSrc } from '@/components/Qanoune/countryFlag'

const CATEGORIES = [
  'Toutes',
  'Entreprise',
  'Travail',
  'Immobilier',
  'Particulier',
]
const COUNTRIES = ['Algérie', 'Tunisie', 'Maroc', 'France']

/**
 * The model catalogue as the design draws it. The Contratèque is not open yet, so
 * LawAssis only shows it behind the « bientôt disponible » veil (ComingSoon makes
 * it unreachable): nothing here opens an order, and the filters do not filter.
 */
const ContractCatalogue = () => (
  <div className='la_catalogue'>
    <h2 className='ac_h2'>Catalogue des modèles</h2>

    <div className='ct_filters'>
      <div className='ct_filter_pills'>
        {CATEGORIES.map((category, index) => (
          <button
            type='button'
            className={index === 0 ? 'is_active' : ''}
            key={category}
            tabIndex={-1}
          >
            {category}
          </button>
        ))}
      </div>
      <span className='ct_filter_divider' aria-hidden='true' />
      <div className='ct_filter_pills ct_country_pills'>
        <button type='button' className='is_active' tabIndex={-1}>
          Tous
        </button>
        {COUNTRIES.map((country) => (
          <button type='button' key={country} tabIndex={-1}>
            <img src={flagSrc(country)} alt='' />
          </button>
        ))}
      </div>
    </div>
    <p className='ct_result_count'>
      {CONTRACT_MODELS.length} modèle(s) disponible(s)
    </p>

    <div className='ct_grid'>
      {CONTRACT_MODELS.map((model) => (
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
                ≈ {contractDzdPrice(model.price).toLocaleString('fr-FR')} DZD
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
  </div>
)

export default ContractCatalogue
