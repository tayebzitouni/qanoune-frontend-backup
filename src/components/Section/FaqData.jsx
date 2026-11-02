import Link from 'next/link'
import React from 'react'

import {
  CONSULTATION,
  FORFAITS,
  ORIENTATION,
} from '@/components/EServices/data'

/*
 * The questions of the FAQ page, which the chatbot also answers.
 *
 * What they say about money, plans, payment and routes is read from the same
 * configuration the site runs on, not written here: the prices are the e-services
 * page's (data.ts, equal to the catalogue), the countries are the e-services
 * page's, the way of paying is the gateway rule of the back end (SATIM in dinars
 * for Algeria, Mollie in euros everywhere else), and the plans a cabinet can take
 * are the three of the adhesion page. Only Qanoune Perso can be bought today
 * (Start and Business are « bientôt disponibles »).
 */

const PERSO = FORFAITS.find((forfait) => forfait.slug === 'perso')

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
            Vous pouvez aussi consulter notre équipe : réservez une
            E-Consultation de 30 minutes en visioconférence ({CONSULTATION.prix}
            , soit {CONSULTATION.prixLocal} depuis l&apos;Algérie). Après le
            paiement, vous décrivez votre besoin puis vous choisissez le jour et
            l&apos;heure parmi les créneaux disponibles.
          </li>
          <li>
            L&apos;équipe Qanoune vous accompagne afin de mieux connaître vos
            droits et vous oriente dans les procédures à activer pour les
            protéger. Ne sautez plus sans parachute, optez pour le&nbsp;
            <span className='text-orange'>e-consult</span> ?
            <Link href='/reservation'> Cliquez-ici </Link>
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
          Sur toute la zone{' '}
          <span className='text-orange'>France-Belgique-Maghreb</span>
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
          Le cabinet s’inscrit depuis la page{' '}
          <Link href='/adhesion'>Adhésion</Link> : il remplit le formulaire,
          choisit son plan, puis son profil est publié dans l’annuaire. Trois
          plans existent :
        </p>
        <ul>
          <li>
            <b>Access</b> : trois mois offerts pour référencer votre activité,
            puis passage à un plan payant (ce n’est pas un plan gratuit
            permanent).
          </li>
          <li>
            <b>Access Plus</b> : plan payant, au tarif affiché sur la page
            Adhésion (en euros, ou en dinars depuis l’Algérie).
          </li>
          <li>
            <b>Suits</b> : sur validation de l’équipe Qanoune ; les conditions
            tarifaires sont communiquées lors de la validation du profil.
          </li>
        </ul>
        <p>
          Le cabinet apparaît dans l’annuaire dès son inscription ; le badge «
          Vérifié » s’ajoute lorsque l’équipe a validé ses documents.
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
        <p>
          Rendez-vous sur la page <Link href='/service'>E-services</Link> :
          l’abonnement disponible aujourd’hui est <b>{PERSO.nom}</b> (
          {PERSO.prix} {PERSO.periode}, soit {PERSO.prixLocal} depuis
          l’Algérie), avec 10 e-Consultations de 30 minutes. Les forfaits Start
          et Business sont annoncés « bientôt disponible ».
        </p>
        <p>
          Le paiement se fait en ligne, par carte : CIB ou Edahabia (SATIM, en
          dinars) lorsque vous payez depuis l’Algérie ; carte bancaire (Mollie,
          en euros) depuis tout autre pays. La commande n’accepte ni virement ni
          paiement en espèces. En cas de difficulté, écrivez-nous par e-mail ou
          sur WhatsApp, un de nos assistants vous guidera.
        </p>
      </>
    ),
  },
  {
    index: 4,
    title:
      'Je veux entamer une procédure judiciaire , comment Qanoune peut m’aider ?',
    content: (
      <>
        <p>
          Qanoune n’est pas un cabinet d’avocats et ne vous représente pas
          devant les tribunaux : l’équipe vous aide à qualifier votre besoin et
          à trouver le professionnel adapté. Réservez une E-Consultation (
          {CONSULTATION.prix}) ou lancez l’E-Orientation ({ORIENTATION.prix}),
          puis contactez le cabinet depuis l’annuaire.
        </p>
        <p>
          Si votre besoin est récurrent, l’abonnement {PERSO.nom} (10
          e-Consultations par an) est disponible ; les forfaits Start et
          Business, pour indépendants et entreprises, arrivent bientôt.&nbsp;
          <Link href='/service'>Consultez La page</Link>
        </p>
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
        <Link href='/orientation'>E-Orientation.</Link>
      </>
    ),
  },
  {
    index: 7,
    title: 'Suis-je éligible à l’aide juridictionnelle',
    content: (
      <>
        L’aide juridictionnelle est un dispositif français, accordé sous
        conditions de ressources : être éligible permet de ne pas payer, ou de
        ne payer qu&apos;une partie des honoraires de votre avocat. Vous pouvez
        vérifier votre éligibilité sur le{' '}
        <a
          href='https://www.aide-juridictionnelle.justice.fr/'
          target='_blank'
          rel='noopener noreferrer'
        >
          site officiel
        </a>
        . Qanoune prépare un service pour vous aider à constituer le dossier
        (annoncé « bientôt disponible » sur la page E-services) ; dans
        l’annuaire, les avocats qui acceptent ces dossiers portent la mention «
        Aide juridictionnelle ».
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
      'Combien dois-je payer pour bénéficier des services d’un auxiliaire de justice ?',
    content: (
      <>
        Le professionnel du droit et du chiffre est en général libre de fixer
        ses honoraires. Le coût de sa prestation n’est pas toujours fixe et peut
        varier en fonction de plusieurs éléments : charge de travail, complexité
        de l’affaire, le temps passé, le nombre de déplacements, l’expérience
        dans son domaine... Les honoraires se fixent avec lui dès le premier
        rendez-vous si vous décidez de lui confier votre dossier. Dans le cadre
        de l’&nbsp;
        <Link href='/orientation'>
          <span className='text-orange'>E-Orientation</span>
        </Link>
        &nbsp;({ORIENTATION.prix}, soit {ORIENTATION.prixLocal} depuis
        l’Algérie)&nbsp;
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
        messagerie Qanoune (et par téléphone lorsqu’il est du plan Suits).
        Néanmoins, la plupart ne fournissent pas de conseils gratuits et
        préfèrent fixer un rendez-vous payant afin d’étudier votre situation en
        détail et définir avec vous les prestations qu’il peuvent vous proposer.
        Aussi l’outil
        <Link href='/reservation'>
          <span className='text-orange'> E-consult </span>
        </Link>{' '}
        ({CONSULTATION.prix}, soit {CONSULTATION.prixLocal} depuis l’Algérie)
        est mis à votre disposition sur la plateforme pour répondre aux
        utilisateurs Qanoune sur des questions simples en attendant de pouvoir
        consulter, et uniquement si nécessaire un auxiliaire de justice.
      </>
    ),
  },
  {
    index: 11,
    title:
      'Comment s’inscrire sur Qanoune lorsque je suis utilisateur non profesionnel?',
    content: (
      <>
        Aucun compte n’est nécessaire pour consulter l’annuaire, qui est
        gratuit, ni pour réserver une E-Consultation : votre nom, votre e-mail,
        votre téléphone et votre pays suffisent, et vous recevez un lien
        personnel pour suivre votre rendez-vous. Un espace personnel, avec un
        mot de passe, est créé lorsque vous prenez l’abonnement {PERSO.nom} ou
        l’E-Orientation.
      </>
    ),
  },
]
