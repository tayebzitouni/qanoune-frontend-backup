import React from 'react';
import { Link } from 'react-router-dom';

const FaqSection = () => {
  return (
    <section className="faq_area sec_pad">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="tab-content faq_content" id="myTabContent">
              <div
                className="tab-pane fade show active"
                id="purchas"
                role="tabpanel"
                aria-labelledby="purchas-tab"
              >
                <h3 className="f_p f_size_30 f_500 text-orange mb-5 text-center">
                  Vous trouverez ci-dessous les réponses aux questions les plus
                  fréquentes
                </h3>
                <div id="accordion">
                  <div className="card">
                    <div className="card-header" id="headingOne">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link"
                          data-toggle="collapse"
                          data-target="#collapseOne"
                          aria-expanded="true"
                          aria-controls="collapseOne"
                        >
                          En tant que particulier, pourquoi utiliser Qanoune ?
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>

                    <div
                      id="collapseOne"
                      className="collapse show"
                      aria-labelledby="headingOne"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        <ul>
                          <li>
                            Cela permet de prendre contact avec : Avocat,
                            Huissier, Notaire, E-Comptable de votre choix en
                            fonction de vos propres critères de sélection
                            [compétences, adresse…].
                          </li>
                          <li>
                            Vous pouvez aussi consulter notre équipe, nous vous
                            répondons à vos questions en un maximum de 72H.
                          </li>
                          <li>
                            Qanoune aide à mieux connaître ses droits et les
                            procédures à activer pour les protéger. Ne sautez
                            plus sans parachute, optez pour le{' '}
                            <span className="text-orange">e-consult</span> ?
                            <Link to="/ServiceOffer"> Cliquez-ici </Link>
                          </li>
                        </ul>
                        <p>
                          Nous garantissons{' '}
                          <span className="text-orange">
                            la confidentialité des données
                          </span>{' '}
                          et le{' '}
                          <span className="text-orange">
                            droit de réserve dans l'ensemble des échanges.
                          </span>{' '}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-header" id="headingTwo">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapseTwo"
                          aria-expanded="false"
                          aria-controls="collapseTwo"
                        >
                          Qui sont les utilisateurs de Qanoune ?
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapseTwo"
                      className="collapse"
                      aria-labelledby="headingTwo"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        <ul>
                          <li>
                            Les professionnels du droit et de la comptabilité
                          </li>
                          <li>Les petites et moyennes entreprises</li>
                          <li>Les justiciables personnes physiques</li>
                        </ul>
                        <p>
                          Sur toute la zone{' '}
                          <span className="text-orange">France-Maghreb</span>
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-header" id="headingThree">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapseThree"
                          aria-expanded="false"
                          aria-controls="collapseThree"
                        >
                          Comment s’inscrire à Qanoune  lorsqu’on est un
                          professionnel du droit ou du chiffre ?
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapseThree"
                      className="collapse"
                      aria-labelledby="headingThree"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        <p>
                          Il est obligatoire pour les professionnels désirants
                          figurer sur l’annuaire Qanoune de s’inscrire, c’est
                          gratuit et accessible à tous.{' '}
                        </p>
                        <p>
                          Pour les autres plans et services, c’est selon la
                          situation et le besoin,{' '}
                          <Link to="/Signup"> Cliquez-ici </Link> pour en savoir
                          plus !
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-header" id="headingfour">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapsefour"
                          aria-expanded="false"
                          aria-controls="collapsefour"
                        >
                          Comment acheter un abonnement Qanoune pour les non
                          professionnels?
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapsefour"
                      className="collapse"
                      aria-labelledby="headingfour"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        Suivre les étapes sous la rubrique offre de services
                        ,plusieurs moyens de paiement s’offrent à vous :
                        virement bancaire, Carte Bancaire , ou Cash (bureaux).
                        N’hésitez pas à nous contacter par mail ou WhatsApp en
                        cas de difficulté, un de nos assistants vous guidera.
                      </div>
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-header" id="headingfive">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapsefive"
                          aria-expanded="false"
                          aria-controls="collapsefive"
                        >
                          Je veux entamer une procédure judiciaire , comment
                          Qanoune peut m’aider ?
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapsefive"
                      className="collapse"
                      aria-labelledby="headingfive"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        Un Accompagnement dans les procédures les plus
                        courantes, sera proposé à un tarif forfaitaire annuel
                        dans la rubrique abonnement ,nous vous invitons à
                        consulter nos offres et à vous abonner si vous êtes ,
                        particulier , petite et moyenne entreprise, ou Startup
                        et que vous avez un besoin récurrent d’accompagnement. {' '}
                        <Link to="/Service">Consultez La page</Link>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header" id="heading6">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapse6"
                          aria-expanded="false"
                          aria-controls="collapse6"
                        >
                          Comment choisir un professionnel dans l’annuaire ?
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapse6"
                      className="collapse"
                      aria-labelledby="heading6"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        Identifiez les critères essentiels avant de faire votre
                        choix en fonction de votre : situation géographique, de
                        la complexité de l’affaire, etc. Affinez votre recherche
                        grâce aux filtres disponibles sur la barre de recherche
                        Qanoune, <Link to="/Annuaire">recherchez la page</Link>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header" id="heading7">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapse7"
                          aria-expanded="false"
                          aria-controls="collapse7"
                        >
                          Quel est le domaine d’intervention de l’auxiliaire de
                          justice
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapse7"
                      className="collapse"
                      aria-labelledby="heading7"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        Il est indispensable qu’il ait une compétence adaptée à
                        votre litige. Ex : si vous divorcez c’est un avocat
                        ayant une compétence en droit de la famille ou statut
                        personnel qu’il vous faudra contacter, si vous ne savez
                        pas qui contacter , consulter le service{' '}
                        <Link to="/ServiceOffer">E-Orientation.</Link>
                      </div>
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-header" id="heading8">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapse8"
                          aria-expanded="false"
                          aria-controls="collapse8"
                        >
                          Demander si vous êtes-vous éligible à l’aide
                          juridictionnelle
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapse8"
                      className="collapse"
                      aria-labelledby="heading8"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        Cela peut vous permettre de ne pas payer les honoraires
                        de votre avocat ou vous aider partiellement à régler ces
                        frais. Accéder à notre{' '}
                        <span className="text-orange">guide</span>, information
                        détaillée sur l’aide juridictionnelle pour mieux
                        maîtriser la procédure.
                      </div>
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-header" id="heading9">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapse9"
                          aria-expanded="false"
                          aria-controls="collapse9"
                        >
                          La situation géographique
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapse9"
                      className="collapse"
                      aria-labelledby="heading9"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        Choisir un professionnel qui exerce près de chez vous
                        idéalement.
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header" id="heading10">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapse10"
                          aria-expanded="false"
                          aria-controls="collapse10"
                        >
                          Quel est le montant des honoraires à payer  ?
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapse10"
                      className="collapse"
                      aria-labelledby="heading10"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        e-professionnel est en général libre de fixer ses
                        honoraires. Le coût de sa prestation n’est pas toujours
                        fixe et peut varier en fonction de plusieurs éléments :
                        charge de travail, complexité de l’affaire, le temps
                        passé, le nombre de déplacements, l’expérience dans son
                        domaine... Les honoraires se fixent avec lui dès le
                        premier rendez-vous si vous décidez de lui confier votre
                        dossier. Dans le cadre de la{' '}
                        <span className="text-orange">E-Orientation</span>{' '}
                        <b>
                          il vous sera possible d’être orienté selon votre
                          budget et revenus.
                        </b>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header" id="heading12">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapse12"
                          aria-expanded="false"
                          aria-controls="collapse12"
                        >
                          Puis-je demander conseil gratuitement à un
                          professionnel de l’annuaire Qanoune ?
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapse12"
                      className="collapse"
                      aria-labelledby="heading12"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        Vous pouvez contacter librement un professionnel de
                        notre liste par téléphone ou par message. Néanmoins, la
                        plupart ne fournissent pas de conseils gratuits et
                        préfèrent fixer un rendez-vous payant afin d’étudier
                        votre situation en détail et définir avec vous les
                        prestations qu’il peuvent vous proposer. Aussi l’outil
                        <span className="text-orange"> E-consult </span> est mis
                        à disposition sur la plateforme pour répondre aux
                        utilisateurs Qanoune sur des questions simples en
                        attendant de pouvoir consulter , et uniquement si
                        nécessaire un professionnel assermenté.
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header" id="heading13">
                      <h5 className="mb-0">
                        <button
                          className="btn btn-link collapsed"
                          data-toggle="collapse"
                          data-target="#collapse13"
                          aria-expanded="false"
                          aria-controls="collapse13"
                        >
                          Comment s’inscrire sur Qanoune lorsque je suis
                          utilisateur non profesionnel?
                          <i className="ti-plus"></i>
                          <i className="ti-minus"></i>
                        </button>
                      </h5>
                    </div>
                    <div
                      id="collapse13"
                      className="collapse"
                      aria-labelledby="heading13"
                      data-parent="#accordion"
                    >
                      <div className="card-body">
                        L’utilisation de la plateforme ne nécessite aucune
                        inscription pour les utilisateurs non professionnels et
                        non abonnés. Vous n’avez qu’à profiter de la gratuité de
                        l’annuaire. L’inscription est ouverte uniquement aux
                        abonnés Qanoune Particulier, petites et moyennes
                        entreprises et Startup.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default FaqSection;
