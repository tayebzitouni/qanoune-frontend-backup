import React, { useState } from 'react'
import { Fade } from 'react-awesome-reveal'
import { ImQuotesLeft } from 'react-icons/im'

const items = [
  {
    id: 1,
    description:
      'La panoplie des opportunités que vous avez bien mises en valeur valent bien plus de patience',
    name: 'Mustafa Loughnimi',
    job: 'CEO & founder Precojuric conseils',
  },
  {
    id: 2,
    image: 'https://lexandtaxconsulting.com/images/2019/11/20/belkis.jpg',
    description: 'Super Merci ! et super webinaire très très instructif',
    name: 'Amira BELQUIS BOUSSOUF,',
    job: 'CEO LEX &Tax Consulting',
  },
  {
    id: 3,
    image: '/img/avatar/placeholder_femme.png',
    description:
      "Je vous remercie pour les notes que vous m'avez envoyées qui me seront utiles, encore une fois bravo pour votre sérieux et mille mercis, on vous souhaite une très bonne continuation. Bien à vous",
    name: 'Nawal ACHOU',
  },
  {
    id: 4,
    description:
      "Un grand merci, vous m’avez sauvé ! Ce fut un choc pour moi de découvrir que je n'avais plus de nom de famille sur les papiers officiels et que c’est devenu (SNP). En tant qu’Algérien résident en France depuis plus de 30 ans, je ne savais pas vers qui me tourner et enfin j’ai pu trouver un avocat sur l’annuaire web, je n'étais plus seul au monde et votre équipe a été géniale à travers le suivi et les mises à jour régulières, encore bravo.",
    name: 'SMAINE Abdelkrim',
  },
]

const TestimonialCard = ({ item }) => {
  const [expanded, setExpanded] = useState(false)
  return (
    <figure className='qa_card ac_testi'>
      <ImQuotesLeft className='ac_testi_quote' aria-hidden='true' />
      <blockquote
        id={`testimonial-${item.id}`}
        className={expanded ? 'is_expanded' : ''}
      >
        {item.description}
      </blockquote>
      {item.description.length > 170 && (
        <button
          type='button'
          className='ac_testi_expand'
          aria-controls={`testimonial-${item.id}`}
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Réduire' : 'Lire le témoignage entier'}
        </button>
      )}
      <figcaption>
        {item.image ? (
          <img
            className='ac_testi_avatar'
            src={item.image}
            alt=''
            width='44'
            height='44'
            loading='lazy'
          />
        ) : null}
        <span>
          <span className='ac_testi_name'>{item.name}</span>
          {item.job ? <span className='ac_testi_job'>{item.job}</span> : null}
        </span>
      </figcaption>
    </figure>
  )
}

const Testimonial = () => (
  <section className='erp_testimonial_area sec_pad2' id='testimonial_section'>
    <div className='container'>
      <div className='hosting_title erp_title text-center'>
        <Fade direction='up' duration={1300}>
          <h2 className='f_p f_size_30 l_height50 f_400'>
            Témoignages <b>utilisateurs</b> (les vrais)
          </h2>
        </Fade>
      </div>

      <p className='ac_swipe_hint'>Faites glisser pour voir les témoignages</p>
      <div
        className='ac_testi_slider'
        tabIndex='0'
        aria-label='Témoignages utilisateurs, défilement horizontal sur mobile'
      >
        {items.map((item) => (
          <TestimonialCard item={item} key={item.id} />
        ))}
      </div>
    </div>
  </section>
)

export default Testimonial
