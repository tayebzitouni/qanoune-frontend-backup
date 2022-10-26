import Head from 'next/head'
import { useRouter } from 'next/router'
import Breadcrumb from 'src/components/Section/Breadcrumb'
import Layout from 'src/Layouts/Layout'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOST}${router.asPath}`
  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>CGU/CGC</title>
      </Head>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title="Conditions Générale d'utilisation"
      />
      <section className='seo_service_area sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-md-10 col-md-offset-1 col-sm-12 col-xs-12'>
              <div className='heading'>
                <h2>
                  Conditions Générales <span>d'Utilisation</span>{' '}
                </h2>
              </div>

              <div className='content'>
                <h3>Préambule</h3>

                <p>
                  Notre cabinet digital Qanoune.com s’engage à assurer la
                  protection des données personnelles de ses Utilisateurs.
                </p>
                <p>
                  Aucune donnée n’est transmise par l’intermédiaire de notre
                  site à des tiers non autorisés. Qanoune.com prend toutes les
                  précautions nécessaires à la protection et sécurité des
                  données récoltées.
                </p>
                <p>
                  Qanoune.com traite l’ensemble des données de ses Utilisateurs
                  conformément à la présente politique de confidentialité.
                </p>
                <p>
                  Pour rappel, le RGPD impose une information complète et
                  précise. Dès lors, par souci de bien vous informer, nous
                  allons aborder ci-dessous :
                </p>
                <ul>
                  <li>
                    {' '}
                    <b>Identité et coordonnées de l’organisme</b> (responsable
                    du traitement de données) ;
                  </li>
                  <li>
                    <b>Finalités</b> (à quoi vont servir les données collectées)
                  </li>
                  <li>
                    <b>Base légale</b> du traitement de données ; il peut s’agir
                    du consentement des personnes concernées, de l’exécution des
                    CGV et charte, etc.) ;
                  </li>
                  <li>
                    <b>
                      Caractère obligatoire ou facultatif du recueil des données
                    </b>{' '}
                    : : la réflexion en amont sur l’utilité de collecter les
                    données au vu de l’objectif poursuivi ;
                  </li>
                  <li>
                    <b>
                      Destinataires ou catégories de destinataires des données
                    </b>
                    (qui a besoin d’y accéder ou de les recevoir au vu des
                    finalités définies, y compris les sous-traitants ?) ;
                  </li>
                  <li>
                    <b>Durée de conservation des données ;</b>
                  </li>
                  <li>
                    <b>Droits des personnes concernées</b> (les droits d’accès,
                    de rectification, d’effacement et à la limitation sont
                    applicables ;
                  </li>
                  <li>
                    <b>Coordonnées du délégué à la protection des données</b> de
                    l’organisme, s’il a été désigné, ou d’un point de contact
                    sur les questions de protection des données personnelles ;
                  </li>
                  <li>
                    <b>Droits et obligations</b> selon la RGPD ;
                  </li>
                  <li>
                    <b>Droits et obligations</b> en vertu du contrat ;
                  </li>
                  <li>
                    <b>Droit applicable</b> en cas de litige ;
                  </li>
                  <li>
                    <b>Droit d’introduire une réclamation</b> auprès de la CNIL
                    sur le non-respect d’une de ces dispositions et engagements
                    prédéfinis ;
                  </li>
                </ul>
                <p>
                  <b>
                    <u>
                      Informations supplémentaires à donner en cas de collecte
                      indirecte :
                    </u>
                  </b>
                </p>
                <ul>
                  <li>
                    <b>Catégories de données</b> recueillies ;
                  </li>
                  <li>
                    <b>Source des données</b> (en indiquant notamment si elles
                    sont issues de sources accessibles au public) ;
                  </li>
                </ul>

                <h3>Article 1-Dénomination et présentation</h3>
                <p>
                  Le site Qanoune.com est édité par la société Colibri Juris
                  Solution, SARLU, au capital de 100 €, immatriculée au RCS de
                  Nice sous le numéro 83910910500016 dont le siège social se
                  trouve au 29, Rue Caffarelli– 06000 Nice– France. La Société
                  fournit aux Utilisateurs, par l’intermédiaire du site
                  internet, un service d’annuaire qui permet aux usagers de se
                  mettre en relation avec les Professionnels du droit et de la
                  comptabilité. Aussi, qanoune leur fournit des e-consultations
                  et informations à la demande, et si nécessaire les oriente
                  vers un Professionnel partenaire « Qanoune.com » sur la zone
                  de France-Maghreb.
                </p>
                <p>
                  Aussi, il est rappelé que la société CJS n’est pas un cabinet
                  d’avocats. C’est un cabinet de consulting digital qui fournit
                  des informations brèves dans le cadre de demandes
                  d’informations juridiques, administratives, comptables
                  préliminaires et oriente ensuite ses clients si nécessaire,
                  vers des professionnels partenaires « Qanoune.com ».
                </p>

                <h3>Article 2- Définitions</h3>
                <p>
                  <b>– Site Web</b> : désigne le site internet accessible via
                  l’adresse internet suivante :{' '}
                  <a href='https://qanoune.com'>www.Qanoune.com</a>
                </p>
                <p>
                  <b>– Professionnels</b> : Avocats, Notaires, Huissiers,
                  Experts comptables, Cabinets conseils.
                </p>
                <p>
                  <b>– Utilisateur</b> : toute personne physique majeure
                  capable, ou toute personne morale, ayant souscrit aux
                  e-services qui sont proposés sur le Site Web Qanoune.com,
                  Professionnel du Droit et de la Comptabilité d’une part, et
                  justiciables d’autre part.
                </p>
                <p>
                  <b>– Donnée personnelle </b> : toute information relative à
                  une personne physique identifiée ou qui peut être identifiée,
                  directement ou indirectement, par référence à un numéro
                  d’identification ou à un ou plusieurs éléments qui lui sont
                  propres.
                </p>
                <p>
                  <b>– Un Compte Utilisateur</b> : désigne l’espace personnel de
                  l’utilisateur sur le site permettant de souscrire aux services
                  proposés.
                </p>
                <p>
                  <b>– L’annuaire</b> : Il permet la recherche par critères de
                  sélection d’un PROFIL professionnel , et la prise de contact
                  avec lui .
                </p>
                <p>
                  <b>– La Finalité du site et du cabinet DIGITAL (SERVICE)</b> :
                  consiste à permettre aux Utilisateurs Justiciables de la zone
                  France MAGHREB de retrouver plus facilement les Professionnels
                  du Droit et de la Comptabilité et de se mettre en relation
                  avec eux via l’annuaire. Il permet également d’accéder à des
                  offres d’accompagnements et d’informations sur des
                  problématiques spécifiques par le biais du service e-consult.
                </p>

                <h3>Article 3- Les données à caractère personnel</h3>
                <p>
                  La navigation sur le Site Web est libre ainsi que
                  l’utilisation du Service. Néanmoins, en application des
                  dispositions de la loi informatique et libertés n°78-17 du 6
                  janvier 1978, l’Utilisateur doit obligatoirement donner, de
                  manière expresse, son accord à la collecte et au traitement
                  par la Société ou ses partenaires de certaines données
                  personnelles dites comportementales nécessaires à la
                  fourniture du Service et notamment à l’établissement de
                  statistiques concernant les mesures de la fréquentation de
                  chaque Profil Utilisateur inscrit et ce conformément aux
                  dispositions légales applicables.
                </p>
                <p>
                  Qanoune.com est amené à collecter et traiter certaines des
                  données personnelles de l’Utilisateur lorsque ce dernier
                  consulte le Site Internet et utilise les services proposés,
                  Ainsi, parmi les données collectées figurent :
                </p>
                <ul>
                  <li> L’identité de l’Utilisateur</li>
                  <li> L’adresse IP de l’Utilisateur</li>
                  <li> La création d’un compte</li>
                  <li>
                    {' '}
                    Le contenu de création d’un Document (coordonnées postales
                    et/ou électroniques)
                  </li>
                  <li>
                    {' '}
                    Les informations de paiement d’un Service (numéro de carte
                    bancaire)
                  </li>
                  <li>
                    Contenu de demande de renseignement ou de prise de contact
                  </li>
                  <li>Contenu de rédaction d’un commentaire</li>
                </ul>

                <p>
                  Qanoune.com est, cependant, très sensible à la protection des
                  données personnelles. L’ensemble des règles applicables à la
                  protection des données personnelles, en vertu du RGPD
                  (Règlement UE 2016/679) sont exposées ci-après :
                </p>

                <h3>3.1 Collecte et diffusion des données personnelles</h3>
                <p>
                  L’accès au traitement des données personnelles permet
                  d’améliorer le site et les services proposés.
                </p>
                <p>
                  Toutes les autres données à caractère personnel recueillies
                  par Notre Site sont obligatoires et nécessaires pour
                  bénéficier des Services proposés par Qanoune.com. Chaque
                  donnée collectée par la Société est en accord avec la ou les
                  finalités de traitement utiles à la compréhension de
                  l’algorithme et de sa logique.
                </p>
                <p>
                  L’ensemble des données personnelles ainsi recueillies par le
                  site peuvent être transmises à des prestataires extérieurs
                  afin d’assurer le bon fonctionnement des Services, notamment
                  le traitement effectif du paiement. Lors d’un paiement en
                  ligne, toutes les données personnelles transmises sont
                  protégées et sécurisées.
                </p>

                <h3> 3.2 Conservation des données personnelles</h3>
                <p>
                  L’Utilisateur dispose d’un droit d’accès, de modification, de
                  rectification et de suppression des données qui le concernent,
                  conformément à la loi « Informatique et libertés » n° 78-17 du
                  6 janvier 1978.
                </p>
                <ul>
                  <li>
                    <b>Droit d’accès à l’ensemble de vos données</b>
                  </li>
                </ul>
                <p>
                  Pour connaître les données le concernant en possession de
                  Qanoune.com, l’Utilisateur peut{' '}
                  <b>demander une copie de ses données personnelles </b> sous
                  une forme électronique d’usage courant.
                </p>
                <ul>
                  <li>
                    <b>Droit de rectification</b>
                  </li>
                </ul>
                <p>
                  L’utilisateur peut demander{' '}
                  <b>à rectifier ou compléter ses données personnelles,</b> si
                  elles sont inexactes ou incomplètes.
                </p>
                <ul>
                  <li>
                    <b>Droit d’opposition</b>
                  </li>
                </ul>
                <p>
                  L’utilisateur{' '}
                  <b>
                    peut s’opposer à tout traitement de ses données personnelles
                  </b>{' '}
                  lorsque ce traitement est fondé sur notre intérêt légitime (y
                  compris le profilage).
                </p>
                <p>
                  Qanoune.com cessera le cas échéant d’utiliser les données
                  personnelles à cette fin, à moins qu’elle puisse démontrer un
                  motif légitime et impérieux à ce traitement ou que ce
                  traitement soit nécessaire pour l’établissement, l’exercice ou
                  la défense de droits en justice.
                </p>
                <p>
                  S’agissant des sollicitations de marketing direct que
                  l’Utilisateur reçoit de la part de Qanoune.com, il{' '}
                  <b>
                    est possible à l’utilisateur de revenir sur le consentement
                  </b>{' '}
                  qu’il aura donné afin de ne plus recevoir de sollicitations.
                </p>
                <p>
                  Cette faculté est offerte à l'Utilisateur à tout moment et lui
                  sera rappelée dans les messages qu’il recevra de la part de la
                  Société.
                </p>
                <p>
                  Les données personnelles de l’Utilisateur sont conservées
                  jusqu’à leur suppression à la demande de l’Utilisateur ou par
                  la Société.
                </p>
                <ul>
                  <li>
                    <b>Droit au retrait</b>
                  </li>
                </ul>
                <p>
                  Le droit au
                  <b>
                    Le droit au{' '}
                    <b>
                      retrait du consentement à tout moment est possible si la
                      base légale du traitement est le consentement des
                      personnes.
                    </b>{' '}
                  </b>
                  . L’Utilisateur pourra contacter notre support technique à
                  cette adresse afin d’y parvenir : <b>support@qanoune.com</b>
                </p>
                <p>
                  Qanoune.com conservera dans ses systèmes informatiques et dans
                  des conditions raisonnables de sécurité une preuve de la
                  transaction comprenant le bon de commande et la facture
                  conformément aux dispositions du Code de commerce relatives à
                  la durée de conservation des livres et documents créés à
                  l’occasion d’activités commerciales et du Code de la
                  consommation relatives à la conservation des contrats conclus
                  par voie électronique, en l’occurrence <b>dix ans</b>.
                </p>
                <h3>3.3 Responsable du traitement des données</h3>
                <p>
                  La personne morale responsable du traitement des données
                  personnelles est la société Colibri Juris Solution, SARLU, au
                  capital de 100 €, immatriculée au RCS de Nice sous le numéro
                  83910910500016 dont le siège social se trouve 29, Rue
                  Caffarelli– 06000 Nice– France.
                </p>
                <h3>Article 5- Accès au site et aux services</h3>
                <p>
                  Pour accéder au Service Annuaire et Fiche Individuelle et/ou
                  d’une Page Cabinet, le professionnel doit obligatoirement se
                  connecter à son Compte en renseignant ses informations
                  Professionnels, via son espace de connexion sur le Site
                  Internet à l’adresse
                  <a href='http://qanoune.com'>www.qanoune.com</a>
                </p>
                <h4>5.1. Description du Service</h4>

                <p>
                  Le Service permet la création, l’édition, le référencement, la
                  publication et la mise en ligne d’une Fiche Individuelle et/ou
                  d’une Page Cabinet sur le Site Internet, à travers lequel le
                  Professionnel peut publier et diffuser des renseignements sur
                  son activité professionnelle ou sur son cabinet de manière
                  générale,<b> sans faire de PUBLICITE. </b>
                </p>
                <p>
                  Il existe trois plans de service, un qui est gratuit et qui
                  comprend l’accès à l’option sus mentionnées, deux autres
                  accessibles en contrepartie d’un paiement et d’une adhésion
                  annuelle.
                </p>
                <p>
                  Le service d’e-consulting en ligne et d’e-orientation est
                  destiné aux Utilisateurs non Professionnels, personnes
                  physiques et/ou morales.
                </p>
                <h3>Article 6- Droits et obligations des parties</h3>
                <h4>6.1. Obligations de l’Utilisateur</h4>
                <p>
                  L’Utilisateur<b> s’engage à utiliser </b>le Site :
                </p>
                <p>-Sous sa propre identité ;</p>
                <p>
                  -Uniquement pour des activités prévues aux présentes CGU ;
                </p>
                <p>
                  -En respectant les règles légales et réglementaires en vigueur
                  ;
                </p>
                <p>-En lien avec son objet social ;</p>
                <p>-En ne causant aucun trouble à l’ordre public ;</p>
                <p>
                  - L'utilisateur<b> s’interdit de transmettre ou de vendre</b>,
                  de quelque manière que ce soit, des textes contenus dans le
                  site <a href='https://qanoune.com'>Qanoune.com</a> et plus
                  généralement de lui porter atteinte de quelque façon que ce
                  soit. La violation de ces dispositions impératives est
                  passible des sanctions applicables au délit de contrefaçon ou
                  de concurrence déloyale, et expose les contrevenants à des
                  poursuites civiles et pénales.
                </p>
                <h4>6.2. Responsabilité</h4>
                <p>
                  -Qanoune.com{' '}
                  <b>s’efforce de maintenir le Site accessible à tout moment</b>{' '}
                  pour ainsi permettre son utilisation. Toutefois Qanoune.com{' '}
                  <b>ne peut le garantir</b> et l'Utilisateur pourrait souffrir
                  d’interruptions notamment pour des raisons de maintenance, de
                  mise à jour ou d’accessibilité au site.
                </p>
                <p>
                  -Qanoune.com ne peut être tenu <b>responsable </b>envers
                  l’Utilisateur, ou envers toute autre personne, de quelque
                  dommage-intérêt que ce soit découlant directement ou
                  indirectement de l’utilisation, totale ou partielle, de
                  l’accès ou de <b>l’incapacité d’accéder au Site.</b>
                </p>
                <p>
                  -Par ailleurs, Qanoune.com n’assume également aucune
                  responsabilité pour toute action, erreur ou omission, mauvaise
                  utilisation et conséquences découlant de l’utilisation
                  partielle ou totale du Site.
                </p>

                <h3>Article 7 - Propriété intellectuelle</h3>
                <p>
                  La Société
                  <u>
                    <b>
                      {' '}
                      est le titulaire exclusif des droits intellectuels sur le
                      Site Internet et notamment de l’ensemble des textes,
                      commentaires, ouvrages, illustrations, vidéos et images,
                      qu’ils soient visuels ou sonores, reproduits sur le Site
                      Web ainsi que ses bases de données dont elle est l’unique
                      productrice,
                    </b>
                  </u>
                  , à l’exception du contenu que l’Utilisateur envoie par le
                  Module “envoyer un message” et dont il est propriétaire
                  exclusif.
                </p>
                <p>
                  Toutes ces créations intellectuelles sont protégées au titre
                  du droit d’auteur, du droit des marques, droit des brevets, du
                  droit sui generis des bases de données et droit à l’image, et
                  ce pour le monde entier.
                </p>
                <p>
                  <b>
                    Ces créations sont la propriété pleine et entière de la
                    SARLU CJS.
                  </b>
                </p>
                <p>
                  *La propriété de certaines images sont libres de droit, ou
                  (droits réservés)
                </p>
                <h3>Article 8 - Modification des CGU</h3>
                <p>
                  Les présentes CGU sont susceptibles d’être modifiées à tout
                  moment, notamment en cas d’évolutions techniques, légales ou
                  jurisprudentielles ou lors de la mise en place de nouveaux
                  services.
                </p>
                <p>
                  L’utilisateur sera informé de ces modifications et pourra
                  choisir de se désabonner du Service et des options si elles ne
                  lui conviennent pas en envoyant une demande par mail à
                  support@qanoune.com
                </p>
                <h3>
                  Article 9 - Loi applicable et attribution de juridiction
                </h3>
                <p>
                  Le présent Contrat est soumis au <b>droit français</b>.
                </p>
                <p>
                  En cas de difficulté relative à l’interprétation et/ou
                  l’application des présentes CGU, le présent contrat sera
                  soumis à la compétence exclusive{' '}
                  <b>de la juridiction de Nice.</b>
                </p>
                <h3> Article 10- Dispositions Diverses</h3>
                <h4>10.1. – Mise à jour des CGU</h4>
                <p>
                  La Société est susceptible de modifier et/ou mettre à jour les
                  termes des CGU en fonction de certaines nécessités économiques
                  ou légales ;
                </p>
                <p>
                  La Société se réserve le droit de modifier, à tout moment, les
                  caractéristiques du Service, sans que lesdites modifications
                  n’entraînent de modifications substantielles.
                </p>
                <h4>10.2. – Intégralité du contrat</h4>
                <p>
                  Les dispositions des présentes CGU expriment l’intégralité de
                  l’accord conclu entre l’Utilisateur et la Société. Elles
                  prévalent sur toute proposition, échange de lettres
                  antérieures et postérieures à la conclusion des présentes,
                  ainsi que sur toute autre disposition figurant dans les
                  documents échangés entre les parties et relatifs à l’objet des
                  CGU, sauf avenant dûment signé par les représentants des deux
                  parties.
                </p>
                <h4>10.3. – Nullité</h4>
                <p>
                  Si une ou plusieurs dispositions des présentes CGU sont tenues
                  pour non valides ou déclarées comme telles en application
                  d’une loi, d’un règlement ou à la suite d’une décision devenue
                  définitive d’une juridiction compétente, les autres
                  stipulations des présentes CGU garderont toute leur force et
                  leur portée.
                </p>
                <p>
                  Le cas échéant la Société s’engage à supprimer et remplacer
                  immédiatement ladite clause par une clause juridiquement
                  valide.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

Page.getLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
    >
      {page}
    </Layout>
  )
}

export async function getStaticProps(context) {
  return {
    props: {}, // will be passed to the page component as props
  }
}

export default Page
