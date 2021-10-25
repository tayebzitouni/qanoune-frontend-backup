import React from 'react';
import { Reveal } from 'react-reveal';
import Sectitle from '../Title/Sectitle';
import AdvantageItem from './AdvantageItem';

const AdvantagesSection = () => {
  return (
    <section className="hosting_service_area sec_pad">
      <div className="container">
        <div className="hosting_title text-center">
          <Reveal effect="fadeInUp" duration={1300}>
            <h2 className={`f_p f_size_30 l_height50 f_400`}>
              Avantages <b>Qanoune</b>
            </h2>
          </Reveal>
        </div>

        <Reveal bottom duration={300}>
          <div className="row">
            <AdvantageItem
              image="1.png"
              title="Annuaire Professionel"
              description="Les professionnels du droit et du chiffre peuvent intégrer notre annuaire numérique et être référencés gratuitement. Les justiciables, utilisateurs d’internet pourront les retrouver de manière simple efficace et rapide sur l’ensemble de la zone Euro-Maghreb"
            />
            <AdvantageItem
              image="4.png"
              title="Conseils et accompagnements personnalisés"
              description="Les justiciables , particuliers et entreprises, peuvent accéder à nos e-services et à nos offres d’accompagnements personnalisés, de n’importe où et n’importe quand."
            />
            <AdvantageItem
              image="2.png"
              title="Coût très avantageux"
              description="Nos tarifs sont abordables et prévisibles, vous ne réglez que ce qui est déjà prédéfinis et rien de plus ! Des forfaits transparents à la carte sur les procédures juridiques et financières les plus courantes."
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
};
export default AdvantagesSection;
