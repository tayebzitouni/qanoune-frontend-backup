import React from 'react';
import { Link } from 'react-router-dom';

export const FAQ_DATA = [
  {
    index: 0,
    title: `En tant que particulier, pourquoi utiliser Qanoune?`,
    content: (
      <>
        <ul>
          <li>
            Cela permet de prendre contact avec : Avocat, Huissier, Notaire,
            E-Comptable de votre choix en fonction de vos propres critères de
            sélection [compétences, adresse…].
          </li>
          <li>
            Vous pouvez aussi consulter notre équipe, nous vous répondons à vos
            questions en un maximum de 72H.
          </li>
          <li>
            Qanoune aide à mieux connaître ses droits et les procédures à
            activer pour les protéger. Ne sautez plus sans parachute, optez pour
            le <span className='text-orange'>e-consult</span> ?
            <Link to='/ServiceOffer'> Cliquez-ici </Link>
          </li>
        </ul>
        <p>
          Nous garantissons{' '}
          <span className='text-orange'>la confidentialité des données</span> et
          le{' '}
          <span className='text-orange'>
            droit de réserve dans l'ensemble des échanges.
          </span>{' '}
        </p>
      </>
    )
  },
  {
    index: 1,
    title: 'Qui sont les utilisateurs de Qanoune ?',
    content: (
      <>
        <ul>
          <li>Les professionnels du droit et de la comptabilité</li>
          <li>Les petites et moyennes entreprises</li>
          <li>Les justiciables personnes physiques</li>
        </ul>
        <p>
          Sur toute la zone <span className='text-orange'>France-Maghreb</span>
        </p>
      </>
    )
  },
  {
    index: 2,
    title:
      'Comment s’inscrire à Qanoune lorsqu’on est un professionnel du droit ou du chiffre ?',
    content: (
      <>
        <p>
          Il est obligatoire pour les professionnels désirants figurer sur
          l’annuaire Qanoune de s’inscrire, c’est gratuit et accessible à tous.{' '}
        </p>
        <p>
          Pour les autres plans et services, c’est selon la situation et le
          besoin, <Link to='/Signup'> Cliquez-ici </Link> pour en savoir plus !
        </p>
      </>
    )
  },
  {
    index: 3,
    title:
      'Comment acheter un abonnement Qanoune pour les non professionnels ?',
    content: (
      <>
        Suivre les étapes sous la rubrique offre de services ,plusieurs moyens
        de paiement s’offrent à vous : virement bancaire, Carte Bancaire , ou
        Cash (bureaux). N’hésitez pas à nous contacter par mail ou WhatsApp en
        cas de difficulté, un de nos assistants vous guidera.
      </>
    )
  },
  {
    index: 4,
    title:
      'Je veux entamer une procédure judiciaire , comment Qanoune peut m’aider ?',
    content: (
      <>
        Un Accompagnement dans les procédures les plus courantes, sera proposé à
        un tarif forfaitaire annuel dans la rubrique abonnement ,nous vous
        invitons à consulter nos offres et à vous abonner si vous êtes ,
        particulier , petite et moyenne entreprise, ou Startup et que vous avez
        un besoin récurrent d’accompagnement.{' '}
        <Link to='/Service'>Consultez La page</Link>
      </>
    )
  },
  {
    index: 5,
    title: 'Comment choisir un professionnel dans l’annuaire ?',
    content: (
      <>
        Identifiez les critères essentiels avant de faire votre choix en
        fonction de votre : situation géographique, de la complexité de
        l’affaire, etc. Affinez votre recherche grâce aux filtres disponibles
        sur la barre de recherche Qanoune,{' '}
        <Link to='/Annuaire'>recherchez la page</Link>
      </>
    )
  },
  {
    index: 6,
    title: ' Quel est le domaine d’intervention de l’auxiliaire de justice',
    content: (
      <>
        Il est indispensable qu’il ait une compétence adaptée à votre litige. Ex
        : si vous divorcez c’est un avocat ayant une compétence en droit de la
        famille ou statut personnel qu’il vous faudra contacter, si vous ne
        savez pas qui contacter , consulter le service{' '}
        <Link to='/ServiceOffer'>E-Orientation.</Link>
      </>
    )
  },
  {
    index: 7,
    title: ' Demander si vous êtes-vous éligible à l’aide juridictionnelle',
    content: (
      <>Choisir un professionnel qui exerce près de chez vous idéalement.</>
    )
  },
  {
    index: 8,
    title: ' La situation géographique',
    content: (
      <>
        Cela peut vous permettre de ne pas payer les honoraires de votre avocat
        ou vous aider partiellement à régler ces frais. Accéder à notre{' '}
        <span className='text-orange'>guide</span>, information détaillée sur
        l’aide juridictionnelle pour mieux maîtriser la procédure.
      </>
    )
  },
  {
    index: 9,
    title: 'Quel est le montant des honoraires à payer ?',
    content: (
      <>
        e-professionnel est en général libre de fixer ses honoraires. Le coût de
        sa prestation n’est pas toujours fixe et peut varier en fonction de
        plusieurs éléments : charge de travail, complexité de l’affaire, le
        temps passé, le nombre de déplacements, l’expérience dans son domaine...
        Les honoraires se fixent avec lui dès le premier rendez-vous si vous
        décidez de lui confier votre dossier. Dans le cadre de la{' '}
        <span className='text-orange'>E-Orientation</span>{' '}
        <b>
          il vous sera possible d’être orienté selon votre budget et revenus.
        </b>
      </>
    )
  },
  {
    index: 10,
    title:
      '  Puis-je demander conseil gratuitement à un professionnel de l’annuaire Qanoune ?',
    content: (
      <>
        Vous pouvez contacter librement un professionnel de notre liste par
        téléphone ou par message. Néanmoins, la plupart ne fournissent pas de
        conseils gratuits et préfèrent fixer un rendez-vous payant afin
        d’étudier votre situation en détail et définir avec vous les prestations
        qu’il peuvent vous proposer. Aussi l’outil
        <span className='text-orange'> E-consult </span> est mis à disposition
        sur la plateforme pour répondre aux utilisateurs Qanoune sur des
        questions simples en attendant de pouvoir consulter , et uniquement si
        nécessaire un professionnel assermenté.
      </>
    )
  },
  {
    index: 11,
    title:
      'Comment s’inscrire sur Qanoune lorsque je suis utilisateur non profesionnel?',
    content: (
      <>
        L’utilisation de la plateforme ne nécessite aucune inscription pour les
        utilisateurs non professionnels et non abonnés. Vous n’avez qu’à
        profiter de la gratuité de l’annuaire. L’inscription est ouverte
        uniquement aux abonnés Qanoune Particulier, petites et moyennes
        entreprises et Startup.
      </>
    )
  }
];
