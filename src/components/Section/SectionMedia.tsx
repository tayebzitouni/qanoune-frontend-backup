import React, { FC } from 'react';

import FeatureItem from '../Features/FeatureItem';
import FeaturesGroup from '../Features/FeaturesGroup';

interface SectionMediaProps {
  scrollDown: React.RefObject<HTMLDivElement>;
}

const SectionMedia: FC<SectionMediaProps> = ({ scrollDown }) => {
  return (
    <section className='pad_top_100' ref={scrollDown}>
      <div className='container'>
        <div className=''>
          <FeaturesGroup
            rowClass='row '
            image='pro1.svg'
            btnTitle="Je m'inscris gratuitement"
            redirectUrl='/signup?plan=plan-marhaba'
            title="Vous avez besoin d'être <b>accessible via le web?</b>"
            description=''
          >
            <FeatureItem
              iconName='arrow'
              text='Intégrez notre annuaire et créez votre fiche professionnelle'
            />
            <FeatureItem
              iconName='arrow'
              text='Bénéficiez d’un référencement web de qualité'
            />
            <FeatureItem
              iconName='arrow'
              text='Tenez-vous prêts à accueillir vos futurs E-clients'
            />
          </FeaturesGroup>
          <FeaturesGroup
            rowClass='row agency_featured_item_two flex-row-reverse'
            image='pro2.svg'
            btnTitle="J'adhère"
            redirectUrl='/signup?plan=plan-oustad'
            title='Devenez un <b>cabinet augmenté</b>, en adhérent à notre programme “ <b>le modèle juridique 3.0</b> ”'
            description={`<span class="pink_underline">Boostez</span> vos performances grâce :`}
          >
            <FeatureItem
              iconName='arrow'
              text='Aux ateliers de formations en Design juridique'
            />
            <FeatureItem
              iconName='arrow'
              text="A l'accès à des solutions digitales d’optimisation (à tarifs remisés)"
            />
            <FeatureItem
              iconName='arrow'
              text='Aux ateliers de monitorat et coaching “Expert”'
            />
          </FeaturesGroup>
          <FeaturesGroup
            rowClass='row'
            image='pro3.svg'
            redirectUrl='/signup?plan=plan-suits'
            btnTitle='Devenez partenaire SUITS'
            title='Vous êtes déjà un <b>cabinet augmenté</b>?'
            description=''
          >
            <FeatureItem
              iconName='check'
              text='Vous êtes experts dans votre domaine'
            />
            <FeatureItem
              iconName='check'
              text='Vous avez une ou plusieurs spécialisations à fortes valeurs ajoutées?'
            />
            <FeatureItem
              iconName='check'
              text='Vous êtes initiés aux outils digitaux'
            />
          </FeaturesGroup>
        </div>
      </div>
    </section>
  );
};

export default SectionMedia;
