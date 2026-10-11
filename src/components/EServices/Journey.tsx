import React, { PropsWithChildren } from 'react'
import { IconType } from 'react-icons'
import { LuBot, LuFileSignature, LuUsers, LuVideo } from 'react-icons/lu'

/*
 * "Vos e-services, un seul parcours": the four steps, then whatever the page
 * puts under them (the three service cards and the note). From the current
 * Qanoune Connect design. It only describes how the real services connect —
 * no price or service is defined here.
 */
const STEPS: [IconType, string, string][] = [
  [
    LuBot,
    'Faites qualifier votre besoin',
    'Quelques questions suffisent pour cadrer votre matière, votre pays et votre urgence.',
  ],
  [
    LuVideo,
    'Obtenez votre e-consultation',
    "30 minutes avec un conseiller Qanoune, en visio, par téléphone ou à l'écrit.",
  ],
  [
    LuFileSignature,
    'Confiez vos formalités',
    'Contrats, dépôts et démarches pris en charge à la carte ou par abonnement.',
  ],
  [
    LuUsers,
    'Soyez orienté si nécessaire',
    'Votre besoin qualifié peut être transmis au cabinet ou au professionnel le plus adapté.',
  ],
]

const Journey = ({ children }: PropsWithChildren<unknown>) => (
  <section id='parcours' className='es_journey'>
    <h2>Vos e-services, un seul parcours</h2>
    <ol className='es_journey_list'>
      {STEPS.map(([Icon, title, text], i) => (
        <li key={title}>
          <span className='es_journey_icon'>
            <Icon />
          </span>
          <p className='es_journey_title'>{`${i + 1}. ${title}`}</p>
          <p className='es_journey_text'>{text}</p>
        </li>
      ))}
    </ol>
    {children}
  </section>
)

export default Journey
