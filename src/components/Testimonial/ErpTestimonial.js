import React, { Component } from 'react';
import Slider from 'react-slick';
import Sectitle from '../Title/Sectitle';
import { ImQuotesLeft } from 'react-icons/im';
import Reveal from 'react-reveal/Reveal';

class ErpTestimonial extends Component {
  constructor() {
    super();
    this.next = this.next.bind(this);
    this.previous = this.previous.bind(this);
    this.state = {
      items: [
        {
          id: 1,
          image:
            'https://media-exp3.licdn.com/dms/image/C4D03AQF44sTtzcaf8w/profile-displayphoto-shrink_400_400/0/1571912411206?e=1630540800&v=beta&t=CR4SxtgjQyVpz6fzRJGX2tj_IVO3bu515vdmoGwx6tI',
          description:
            'La panoplie des opportunités que vous avez bien mises en valeur valent bien plus de patience',
          name: 'Mustafa Loughnimi',
          job: 'CEO & founder Precojuric conseils'
        },
        {
          id: 2,
          image: 'http://lexandtaxconsulting.com/images/2019/11/20/belkis.jpg',
          description: 'Super Merci ! et super webinaire très très instructif',
          name: 'Amira BELQUIS BOUSSOUF,',
          job: 'CEO LEX &Tax Consulting',
          location: 'Officer at Samumed'
        },
        {
          id: 3,
          image: 'placeholder_femme.png',
          description: `Je vous remercie pour les notes que vous m'avez envoyer qui me seront utilent, encors une fois bravo pour votre sérieux et mille merci, on vous souhaite une tres bonne continuations Bien a vous`,
          name: 'Nawal ACHOU',
          job: '10/01/2021'
        },
        {
          id: 4,
          image:
            'https://res.cloudinary.com/mehdi-cloud/image/upload/v1625648913/index_jdpbzh.jpg',
          description: `Un Grand Merci, vous m’avez sauvé ! Ce fut un choc pour moi  de découvrir que  je ne avais plus de Nom de famille  sur les papiers officiels et que c’est devenu (SNP). En tant qu’algérien résident en France depuis plus de 30 ans, je ne savais pas vers qui me tourner et enfin j’ai pu trouver un avocat sur l’annuaire web, je n'étais plus seul au monde et votre équipe a été géniale à travers le suivi et les mises à jour régulières, encore bravo.`,
          name: 'SMAINE Abdelkrim',
          job: ''
          // job: 'Entrepreneur individuel'
        }
      ]
    };
  }
  next() {
    this.slider.slickNext();
  }
  previous() {
    this.slider.slickPrev();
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
          breakpoint: 1200,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 1
          }
        },
        {
          breakpoint: 1100,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1
          }
        },
        {
          breakpoint: 480,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1
          }
        }
      ]
    };
    return (
      <section className="erp_testimonial_area sec_pad2">
        <div className="container">
          <div className="hosting_title erp_title text-center">
            <Reveal effect="fadeInUp" duration={1300}>
              <h2 className={`f_p f_size_30 l_height50 f_400`}>
                Témoignages <b>utilisateurs</b> (les vrais)
              </h2>
            </Reveal>
          </div>
          <div className="row">
            <div className="slider_nav">
              <i className="arrow_left prev" onClick={this.previous}></i>
              <i className="arrow_right next" onClick={this.next}></i>
            </div>
            <Slider
              ref={c => (this.slider = c)}
              className="erp_testimonial_info"
              {...settings}
            >
              {this.state.items.map(item => (
                <div className="item" key={item.id}>
                  <div className="erp_testimonial_item">
                    <div className="content">
                      <div className="quote_point">
                        <ImQuotesLeft />
                      </div>
                      <p
                        className={
                          item.id === 4
                            ? 'desc f_size_14 mt_40'
                            : 'desc f_size_16 mt_40'
                        }
                      >
                        {item.description}
                      </p>
                      <div className="media">
                        <img
                          src={
                            item.image.includes('http')
                              ? item.image
                              : require('../../img/avatar/' + item.image)
                          }
                          width="100"
                          alt="avatar"
                        />
                        <div className="media-body">
                          <h5>{item.name}</h5>
                          <p className="text-orange">{item.job}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </Slider>
          </div>
        </div>
      </section>
    );
  }
}

export default ErpTestimonial;
