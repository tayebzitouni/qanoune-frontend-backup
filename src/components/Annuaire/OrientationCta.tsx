import React from 'react'

import { FlatCity, FlatCountry } from '@/api/models/common'
import { Listing } from '@/api/models/listing'
import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'
import OrientationQuestionnaire from '@/components/Orientation/OrientationQuestionnaire'
import { OrientationQuestion } from '@/components/Orientation/questionnaire'

type Props = {
  questions: OrientationQuestion[]
  professionals: Listing[]
  countries: FlatCountry[]
  cities: FlatCity[]
}

/** Lovable's complete E-Orientation flow, embedded below the real directory. */
const OrientationCta = ({
  questions,
  professionals,
  countries,
  cities,
}: Props) => {
  const { orientation } = useCatalogue()
  return (
    <section
      className='ann_orientation'
      id='e-orientation'
      aria-labelledby='ann-orientation-title'
    >
      <div className='orientation_shell'>
        <header className='ann_orientation_head'>
          <h2 id='ann-orientation-title'>
            E-Orientation : trouvez le professionnel adapté
          </h2>
          <span aria-hidden='true' />
          <p>
            Notre assistant croise votre problématique, votre pays, votre langue
            et vos disponibilités. L’orientation est gratuite ; la mise en
            relation directe est proposée à {orientation.prix} (
            {orientation.prixLocal}).
          </p>
        </header>
        <OrientationQuestionnaire
          questions={questions}
          professionals={professionals}
          countries={countries}
          cities={cities}
        />
      </div>
    </section>
  )
}

export default OrientationCta
