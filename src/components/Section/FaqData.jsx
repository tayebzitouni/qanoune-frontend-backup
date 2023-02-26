import Link from 'next/link'
import React from 'react'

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
            sélection (compétences, adresse…).
          </li>
          <li>
            Vous pouvez aussi consulter notre équipe; nos experts répondent à
            vos questions en un maximum de 72H.
          </li>
          <li>
            L&apos;équipe Qanoune vous accompagne afin de mieux connaître vos
            droits et vous oriente dans les procédures à activer pour les
            protéger. Ne sautez plus sans parachute, optez pour le&nbsp;
            <span className='text-orange'>e-consult</span> ?
            <Link href='/offre-de-service'> Cliquez-ici </Link>
          </li>
        </ul>
        <p>
          Nous garantissons&nbsp;
          <span className='text-orange'>la confidentialité des données</span> et
          le&nbsp;
          <span className='text-orange'>
            droit de réserve dans l&apos;ensemble des échanges.
          </span>
          &nbsp;
        </p>
      </>
    ),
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
    ),
  },
  {
    index: 2,
    title:
      'Comment s’inscrire à Qanoune lorsqu’on est un professionnel du droit ou du chiffre ?',
    content: (
      <>
        <p>
          Il est obligatoire pour les professionnels désirants figurer sur
          l’annuaire Qanoune de s’inscrire, c’est gratuit et accessible à
          tous.&nbsp;
        </p>
        <p>
          Pour les autres plans et services, c’est selon la situation et le
          besoin, <Link href='/signup'> Cliquez-ici </Link> pour en savoir plus
          !
        </p>
      </>
    ),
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
    ),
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
        un besoin récurrent d’accompagnement.&nbsp;
        <Link href='/service'>Consultez La page</Link>
      </>
    ),
  },
  {
    index: 5,
    title: 'Comment choisir un professionnel dans l’annuaire ?',
    content: (
      <>
        Identifiez les critères essentiels avant de faire votre choix en
        fonction de votre : situation géographique, de la complexité de
        l’affaire, etc. Affinez votre recherche grâce aux filtres disponibles
        sur la barre de recherche Qanoune,&nbsp;
        <Link href='/annuaire'>recherchez la page</Link>
      </>
    ),
  },
  {
    index: 6,
    title: ' Quel est le domaine d’intervention de l’auxiliaire de justice ?',
    content: (
      <>
        Il est indispensable qu’il ait une compétence adaptée à votre litige. Ex
        : si vous divorcez c’est un avocat ayant une compétence en droit de la
        famille ou statut personnel qu’il vous faudra contacter, si vous ne
        savez pas qui contacter , consulter le service&nbsp;
        <Link href='/offre-de-service'>E-Orientation.</Link>
      </>
    ),
  },
  {
    index: 7,
    title: 'Suis-je éligible à l’aide juridictionnelle',
    content: (
      <>
        Être éligible permet de ne pas payer, ou de ne payer qu&apos;une partie
        des es honoraires de votre avocat. Accédez à notre&nbsp;
        <span className='text-orange'>guide</span>, contenant des informations
        détaillées sur l’aide juridictionnelle pour mieux maîtriser la
        procédure.
      </>
    ),
  },
  {
    index: 8,
    title: 'La situation géographique',
    content: (
      <>Choisir un professionnel qui exerce près de chez vous idéalement.</>
    ),
  },
  {
    index: 9,
    title:
      'Combien dois-je payer pour bénéficier des services d&apos;un auxiliaire de justice ?',
    content: (
      <>
        Le professionnel du droit et du chiffre est en général libre de fixer
        ses honoraires. Le coût de sa prestation n’est pas toujours fixe et peut
        varier en fonction de plusieurs éléments : charge de travail, complexité
        de l’affaire, le temps passé, le nombre de déplacements, l’expérience
        dans son domaine... Les honoraires se fixent avec lui dès le premier
        rendez-vous si vous décidez de lui confier votre dossier. Dans le cadre
        de la&nbsp;
        {
          // TODO: ce lien doit rediriger vers le formulaire et selectionner l&apos;option e-consultation
        }
        <span className='text-orange'>e-Orientation</span>&nbsp;
        <b>
          il vous sera possible d’être orienté selon votre budget et revenus.
        </b>
      </>
    ),
  },
  {
    index: 10,
    title:
      '  Puis-je demander conseil gratuitement à un professionnel de l’annuaire Qanoune ?',
    content: (
      <>
        Vous pouvez contacter librement un professionnel de notre liste par
        téléphone ou par message direct. Néanmoins, la plupart ne fournissent
        pas de conseils gratuits et préfèrent fixer un rendez-vous payant afin
        d’étudier votre situation en détail et définir avec vous les prestations
        qu’il peuvent vous proposer. Aussi l’outil
        {
          // TODO: ce lien doit rediriger vers le formulaire et selectionner l&apos;option e-consultation
        }
        <span className='text-orange'> E-consult </span> est mis à votre
        disposition sur la plateforme pour répondre aux utilisateurs Qanoune sur
        des questions simples en attendant de pouvoir consulter, et uniquement
        si nécessaire un auxiliaire de justice.
      </>
    ),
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
        uniquement aux Particulier, petites et moyennes entreprises et Startup
        qui ont opté pour le pack abonnement.
      </>
    ),
  },
]
