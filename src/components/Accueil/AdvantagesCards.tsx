import React from 'react'

const ADVANTAGES = [
  {
    image: '1.png',
    title: 'Annuaire Professionnel',
    description:
      'Les professionnels du droit et du chiffre peuvent intégrer notre annuaire numérique et être référencés gratuitement. Les justiciables pourront les retrouver de manière simple, efficace et rapide sur l’ensemble de la zone Euro-Maghreb.',
  },
  {
    image: '4.png',
    title: 'Conseils et accompagnements personnalisés',
    description:
      'Les justiciables, particuliers et entreprises, peuvent accéder à nos e-services et à nos offres d’accompagnements personnalisés, de n’importe où et n’importe quand.',
  },
  {
    image: '2.png',
    title: 'Coût très avantageux',
    description:
      'Nos tarifs sont abordables et prévisibles, vous ne réglez que ce qui est déjà prédéfini et rien de plus ! Des forfaits transparents à la carte sur les procédures juridiques et financières les plus courantes.',
  },
]

const AdvantagesCards = () => (
  <section className='ac_wrap ac_section' id='advantage_section'>
    <h2 className='ac_h2'>Avantages Qanoune</h2>
    <div className='ac_cards3'>
      {ADVANTAGES.map((a) => (
        <div className='ac_card ac_adv' key={a.title}>
          <img src={`/img/icons/${a.image}`} alt='' />
          <h3>{a.title}</h3>
          <p>{a.description}</p>
        </div>
      ))}
    </div>
  </section>
)

export default AdvantagesCards
