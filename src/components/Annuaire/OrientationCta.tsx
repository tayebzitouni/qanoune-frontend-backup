import React from 'react'

import OrientationQuestionnaire from '@/components/Orientation/OrientationQuestionnaire'
import { DEFAULT_ORIENTATION_QUESTIONS } from '@/components/Orientation/questionnaire'

/** The directory shows the E-Orientation conversation, closed until launch. */
const OrientationCta = () => (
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
      </header>
      <OrientationQuestionnaire
        questions={DEFAULT_ORIENTATION_QUESTIONS}
        closed
      />
    </div>
  </section>
)

export default OrientationCta
