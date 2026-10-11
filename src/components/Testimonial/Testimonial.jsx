import React, { Component } from 'react'
import { LuQuote } from 'react-icons/lu'
import Slider from 'react-slick'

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
    image: 'http://lexandtaxconsulting.com/images/2019/11/20/belkis.jpg',
    description: 'Super Merci ! et super webinaire très très instructif',
    name: 'Amira BELQUIS BOUSSOUF,',
    job: 'CEO LEX &Tax Consulting',
    location: 'Officer at Samumed',
  },
  {
    id: 3,
    image: '/img/avatar/placeholder_femme.png',
    description: `Je vous remercie pour les notes que vous m&apos;avez envoyer qui me seront utilent, encore une fois bravo pour votre sérieux et mille merci, on vous souhaite une tres bonne continuations. Bien a vous`,
    name: 'Nawal ACHOU',
  },
  {
    id: 4,
    description: `Un Grand Merci, vous m’avez sauvé ! Ce fut un choc pour moi  de découvrir que  je n&apos;avais plus de Nom de famille  sur les papiers officiels et que c’est devenu (SNP). En tant qu’algérien résident en France depuis plus de 30 ans, je ne savais pas vers qui me tourner et enfin j’ai pu trouver un avocat sur l’annuaire web, je n&apos;étais plus seul au monde et votre équipe a été géniale à travers le suivi et les mises à jour régulières, encore bravo.`,
    name: 'SMAINE Abdelkrim',
  },
]

class Testimonial extends Component {
  constructor() {
    super()
    this.state = {
      items,
    }
  }
  render() {
    const settings = {
      dots: false,
      infinite: true,
      speed: 500,
      arrows: false,
      autoplay: true,
      autoplaySpeed: 3000,
      slidesToShow: 3,
      slidesToScroll: 1,
      responsive: [
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 1,
          },
        },
        {
          breakpoint: 640,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1,
          },
        },
      ],
    }
    return (
      <section className='ac_wrap ac_section' id='testimonial_section'>
        <h2 className='ac_h2'>Témoignages utilisateurs (les vrais)</h2>
        <Slider className='ac_testi_slider' {...settings}>
          {this.state.items.map((item) => (
            <div key={item.id}>
              <figure className='ac_card ac_testi'>
                <LuQuote className='ac_testi_quote' aria-hidden='true' />
                <blockquote>{`« ${item.description} »`}</blockquote>
                <figcaption>
                  {item.image ? (
                    <img className='ac_testi_avatar' src={item.image} alt='' />
                  ) : null}
                  <div>
                    <p className='ac_testi_name'>{item.name}</p>
                    {item.job ? (
                      <p className='ac_testi_job'>{item.job}</p>
                    ) : null}
                  </div>
                </figcaption>
              </figure>
            </div>
          ))}
        </Slider>
      </section>
    )
  }
}

export default Testimonial
