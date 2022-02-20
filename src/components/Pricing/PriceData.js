const PriceData = {
  Title: 'Nos Formules',
  Plans: [
    {
      id: 1,
      price: 10,
      image: 'new-home/p-1.png',
      title: 'Entreprises (PME MPI TPE)',
      subtitle: "Service de création et de gestion d'entreprise",
      services: [
        'Structure juridique',
        "Création d'entreprise",
        'Statuts',
        'Bilan',
        'Redressement',
        'Liquidation'
      ],
      btn: `S'abonner`,
      isPopular: false
    },
    {
      id: 2,
      price: 20,
      image: 'new-home/p-3.png',
      title: 'Start-ups',
      subtitle: 'Création de société et Strucutration financière.',
      services: [
        "Structuration et Création d'entreprise",
        'Levée de fonds',
        'Terms Sheets',
        "Protocoles d'investissement",
        "Pacte d'acctionnaire",
        'Vente en ligne / e-commercee ',
        'Contrat en ligne'
      ],
      btn: `S'abonner`,
      isPopular: true
    },
    {
      id: 3,
      price: 30,
      image: 'new-home/p-2.png',
      title: 'Particulier',
      subtitle: 'Droit des étrangers/immigration.',
      services: [
        'Titre de séjour',
        'Carte de résident',
        'Naturalisation',
        "Demande d'asile",
        'Vise/procédure consulaire'
      ],
      btn: `e-consult`,
      isPopular: false
    }
  ],
  ProPlans: [
    {
      id: 1,
      price: 10,
      title: 'Plan Marhaba',
      services: [
        'Carte web professionnelle ',
        'Affichage annuaire professionnel',
        'Référencement SEO',
        'Publication d’articles'
      ],
      btn: `S'abonner`,
      isPopular: false
    },
    {
      id: 2,
      price: 20,
      title: 'Plan Oustad',
      services: [
        `Carte web professionnelle `,
        `Affichage annuaire professionnel`,
        `Référencement SEO`,
        'Publication d’articles',
        `40% off, ateliers modèle juridique 2.0`,
        `40% off, solutions Legaltech`,
        `40% off, site web clé en main`
      ],
      btn: `S'abonner`,
      isPopular: true
    },
    {
      id: 3,
      price: 30,
      title: 'Plan Suits',
      services: [
        `Du sur mesure !`,
        `Offre soumise à conditions  `,
        `Nous contacter `
      ],
      btn: `e-consult`,
      isPopular: false
    }
  ]
};
export default PriceData;
