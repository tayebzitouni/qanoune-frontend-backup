import React from 'react'

/*
 * The one-journey summary at the top of the e-services page, from the
 * Qanoune Connect design. It only describes how the real services below
 * (consultation, orientation, formalities by subscription) connect — no
 * price or service is defined here.
 */
const STEPS: [string, string][] = [
  [
    'Faites qualifier votre besoin',
    'Quelques questions suffisent pour cadrer votre matière, votre pays et votre urgence.',
  ],
  [
    'Obtenez votre e-consultation',
    '30 minutes en visioconférence avec un juriste de l’équipe Qanoune.',
  ],
  [
    'Confiez vos formalités',
    'Démarches et formalités prises en charge à la carte ou par abonnement.',
  ],
  [
    'Soyez orienté si nécessaire',
    'Votre besoin qualifié peut être transmis au cabinet ou au professionnel le plus adapté.',
  ],
]

const Journey = () => (
  <section id='parcours' className='es_journey'>
    <div className='es_journey_card'>
      <h2>Vos e-services, un seul parcours</h2>
      <ol className='es_journey_list'>
        {STEPS.map(([title, text], i) => (
          <li key={title}>
            <span className='es_journey_num'>{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
)

export default Journey
