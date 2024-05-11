import React from 'react';

import FeatureItem from './FeatureItem';
import FeaturesGroup from './FeaturesGroup';


const Features: React.FC = () => {
  return (
    <section className='service_area'>
      <div className='container'>
        <div className='features_info service_content'>
          <FeaturesGroup
            rowClass='row flex-row-reverse'
            image='service_1.svg'
            btnTitle='Je e-consult'
            redirectUrl='/offre-de-service?plan=e-consultation'
            title='Vous recherchez une <b>réponse rapide</b> à votre <b>problème ?</b>'
            description={`Qanoune vous informe et vous accompagne dans vos besoins 
              <span className="orange_underline">juridiques et comptables.</span> <br/> Des options au choix`}
          >
            <FeatureItem iconName='arrow' text='<span className="bubble_number">1</span> Conversation et réponse téléphonique de 30 mn' />
            <FeatureItem iconName='arrow' text='<span className="bubble_number">2</span>  Question simple/ réponse, fiche écrite de 1000 crcts' />
            <FeatureItem iconName='arrow' text='<span className="bubble_number">3</span>  Réponse écrite de consultation détaillée sous 72H max' />
          </FeaturesGroup>

          <FeaturesGroup
            rowClass='row agency_featured_item_two'
            image='service_2.svg'
            btnTitle='E-Orientation'
            redirectUrl='/offre-de-service?plan=e-orientation'
            title="Le Cabinet Digital Qanoune vous <b className='pink_underline'>oriente</b>"
            description=""
          >
            <FeatureItem iconName='arrow' text='Déléguez votre recherche d’avocat, d’expert-comptable, d’huissier, de notaire' />
            <FeatureItem iconName='arrow' text='Trouvez le cabinet qui correspond à vos attentes' />
            <FeatureItem iconName='arrow' text='Réponse et mise en relation sous Max 72 H' />
          </FeaturesGroup>

          <FeaturesGroup
            rowClass='row flex-row-reverse'
            image='service_3.svg'
            btnTitle='Je choisis mon forfait'
            title='START-UP, PME et PMI'
            redirectUrl='https://calendly.com/qanoune42/rdv_entretien'
            description=''
          >
            <FeatureItem iconName='arrow' text="Externalisez la gestion de <b class='orange_underline'>vos formalités</b> administratives et juridiques avec nos forfaits annuels" />
          </FeaturesGroup>
        </div>
      </div>
    </section>
  );
};

export default Features;
