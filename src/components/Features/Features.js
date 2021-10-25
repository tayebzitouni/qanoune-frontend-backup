import { faArrowRight } from '@fortawesome/fontawesome-free-solid';
import React, { Component } from 'react';
import Featuresitems from './Featuresitems';

class Features extends Component {
  render() {
    return (
      <section className="service_area">
        <div className="container">
          {/* <h2
            className="f_size_30 f_600 t_color3 l_height40 text-center wow fadeInUp"
            data-wow-delay="0.3s"
          >
            Ce que nous faisons
          </h2> */}
          <div className="features_info service_content">            
            <Featuresitems
              rowClass="row flex-row-reverse"
              aClass=""
              image="service_1.svg"
              btnTitle="Je e-consult"
              redirectUrl="/ServiceOffer?plan=e-consultation"
              title="Vous recherchez une <b>réponse rapide</b> à votre <b>problème ?</b>"
              descriptions={`Qanoune vous informe et vous accompagne dans vos besoins 
              <span class="orange_underline">juridiques et comptables</span> <br/> Des options au choix :
              <br/>
              <ul class="ul_none_decore ul_lineHeight">
                <li><span class="bubble_number">1</span> Conversation et réponse téléphonique de 30 mn</li>
                <li><span class="bubble_number">2</span> Question simple/ réponse, fiche écrite de 1000 crcts</li>
                <li><span class="bubble_number">3</span> Réponse écrite de consultation détaillée sous 72H max</li>
              </ul>
              `}
            />
            <Featuresitems
              rowClass="row agency_featured_item_two"
              aClass=""
              image="service_2.svg"
              btnTitle="E-Orientation"
              redirectUrl="/ServiceOffer?plan=e-orientation"
              title="Le Cabinet Digital Qanoune vous <b class='pink_underline'>oriente</b>"
              descriptions={`
              <ul class="ul_none_decore ul_lineHeight">
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461785/arrow_udzfh5.png"/>
                    Déléguez votre recherche d’avocat, d’expert-comptable, d’huissier, de notaire</li>
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461785/arrow_udzfh5.png"/>
                  Trouvez le cabinet qui correspond à vos attentes</li>
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461785/arrow_udzfh5.png"/>
                  Réponse et mise en relation sous Max 72 H</li>
              </ul>
              `}
            />
            <Featuresitems
              rowClass="row flex-row-reverse"
              aClass=""
              image="service_3.svg"
              btnTitle="Je choisi mon forfait"
              title="START-UP, PME et PMI"
              redirectUrl="https://calendly.com/qanoune42/rdv_entretien"
              descriptions={`
              <ul class=" ul_lineHeight" style="list-style:none;">
                <li>
                <img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461789/check_pwj1ok.png" width="20" />
                  Externalisez la gestion de <b class='orange_underline'>vos formalités</b> administratives et juridiques avec nos forfaits annuels
                </li>
              </ul>
              `}
              list={['']}
            />
          </div>
        </div>
      </section>
    );
  }
}
export default Features;
