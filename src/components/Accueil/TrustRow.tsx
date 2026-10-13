import React from 'react'
import { LuBadgeCheck, LuCreditCard, LuGlobe, LuLock } from 'react-icons/lu'

import { flagSrc } from '@/components/Qanoune/countryFlag'

const FLAG_COUNTRIES = ['Algérie', 'Belgique', 'France', 'Maroc', 'Tunisie']

const TrustRow = () => (
  <section className='ac_wrap ac_trust_section' style={{ paddingBottom: 8 }}>
    <div className='ac_trust'>
      <div className='ac_trust_item'>
        <LuBadgeCheck aria-hidden='true' />
        <div>
          <p className='ac_trust_title'>Professionnels vérifiés</p>
          <p className='ac_trust_text'>
            Identité et inscription professionnelle vérifiées.
          </p>
        </div>
      </div>
      <div className='ac_trust_item'>
        <LuLock aria-hidden='true' />
        <div>
          <p className='ac_trust_title'>Visio chiffrée</p>
          <p className='ac_trust_text'>
            Confidentialité et secret professionnel.
          </p>
        </div>
      </div>
      <div className='ac_trust_item'>
        <LuCreditCard aria-hidden='true' />
        <div>
          <p className='ac_trust_title'>Paiement sécurisé</p>
          <p className='ac_trust_text'>Des tarifs prévisibles, prédéfinis.</p>
        </div>
      </div>
      <div className='ac_trust_item'>
        <LuGlobe aria-hidden='true' />
        <div>
          <p className='ac_trust_title'>Euro-Maghreb</p>
          <div className='ac_flags'>
            {FLAG_COUNTRIES.map((c) => (
              <img
                key={c}
                className='ac_flag'
                src={flagSrc(c)}
                alt={`Drapeau ${c}`}
                title={c}
                loading='lazy'
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
)

export default TrustRow
