import React from 'react';
import Featuresitems from '../Features/Featuresitems';
import SectionMediaItem from '../Section/SectionMediaItem';

const SectionMedia =({scrollDown})=>{
    return (
      <section className="pad_top_100" ref={scrollDown}>
        <div className="container">
          <div className="">
            <Featuresitems
              rowClass="row "
              aClass=""
              image="pro1.svg"
              btnTitle="Je m'inscris gratuitement"
              redirectUrl="/SignUp?plan=plan-marhaba"
              title="Vous avez besoin d'être <b>accessible via le web?</b>"
              descriptions={`
              <ul class="ul_none_decore ul_lineHeight">
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461785/arrow_udzfh5.png"/>
                  Intégrez notre annuaire et créez votre fiche professionnelle</li>
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461785/arrow_udzfh5.png"/>
                  Bénéficiez d’un référencement web de qualité</li>
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461785/arrow_udzfh5.png"/>
                  Tenez-vous prêts à accueillir vos futurs E-clients</li>
              </ul>
              `}
            />
            <Featuresitems
              rowClass="row agency_featured_item_two flex-row-reverse"
              aClass=""
              image="pro2.svg"
              btnTitle="J'adhère"
              redirectUrl="/SignUp?plan=plan-oustad"
              title="Devenez un <b>cabinet augmenté</b>, en adhérent à notre programme “ <b>le modèle juridique 2.0</b> ”"
              descriptions={`
              <p><span class="pink_underline">Boostez</span> vos performances grâce :</p>
              <ul class="ul_none_decore ul_lineHeight">
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461785/arrow_udzfh5.png"/>
                  Aux ateliers de formations en Design juridique</li>
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461785/arrow_udzfh5.png"/>
                  A l'accès à des solutions digitales d’optimisation (à tarifs remisés)</li>
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461785/arrow_udzfh5.png"/>
                   Aux ateliers de monitorat et coaching “Expert”</li>
              </ul>
              `}
            />
            <Featuresitems
              rowClass="row"
              aClass=""
              image="pro3.svg"
              redirectUrl="/SignUp?plan=plan-suits"
              btnTitle="Devenez partenaire SUITS"
              title="Vous êtes déjà un <b>cabinet augmenté</b>?"
              descriptions={`
              <ul class=" ul_lineHeight" style="list-style:none;">
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461789/check_pwj1ok.png" width="20" />
                Vous êtes experts dans votre domaine</li>
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461789/check_pwj1ok.png" width="20" />
                Vous avez une ou plusieurs spécialisations à fortes valeurs ajoutées?</li>
                <li><img src="https://res.cloudinary.com/mehdi-cloud/image/upload/v1624461789/check_pwj1ok.png" width="20" />
                Vous êtes initiés aux outils digitaux</li>
              </ul>                
              `}
              list={['']}
            />
          </div>
        </div>
      </section>
    );
}
export default SectionMedia;