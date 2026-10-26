import React, { useEffect, useState } from 'react'
import {
  LuArrowLeft,
  LuArrowRight,
  LuBarChart3,
  LuFileText,
  LuPause,
  LuPlay,
  LuSearch,
  LuSparkles,
  LuUser2,
} from 'react-icons/lu'

import { cx } from '@/components/Lv/ui'

import { Button, LinkButton } from './ui'

/*
 * The sections of the adhesion page that are the design's own content, in its own
 * markup (Qanoune Connect: reassurance-relations, note-bubble, pro-demo and the
 * partners block of routes/adhesion).
 */

/* --------------------------------------------------------- reassurance + note */

export const PHRASE_RELATIONS =
  'Chaque mois, plus de 2 500 requêtes sont réalisées grâce à notre plateforme.'

export const ReassuranceRelations = ({ className }: { className?: string }) => (
  <p
    className={cx(
      'mx-auto my-8 flex items-center justify-center gap-3 rounded-2xl border border-gold/40 bg-primary-soft px-5 py-6 text-center text-sm font-medium leading-relaxed text-primary-deep md:my-10 md:px-8',
      className,
    )}
  >
    <LuSparkles className='size-4 shrink-0 text-gold-ink' />
    <span className='min-w-0 text-balance'>{PHRASE_RELATIONS}</span>
  </p>
)

export const NoteBubble = ({
  title = 'À noter :',
  children,
  className,
}: {
  title?: string
  children: React.ReactNode
  className?: string
}) => (
  <div className={cx('flex items-center gap-4', className)}>
    <span className='grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-primary-soft ring-2 ring-gold/40 sm:size-16'>
      <img
        src='/img/qanoune-avatar-3.png'
        alt='Assistante Qanoune'
        width={512}
        height={512}
        loading='lazy'
        className='size-full object-cover'
      />
    </span>
    <div className='min-w-0 flex-1 rounded-3xl border border-gold/40 border-l-4 border-l-primary bg-gold/10 px-6 py-4'>
      <p className='text-sm leading-relaxed text-primary-deep sm:text-base'>
        <strong className='font-semibold text-primary-deep'>{title}</strong>{' '}
        {children}
      </p>
    </div>
  </div>
)

/* ------------------------------------------------------------------ the demo */

const CHAPTERS = [
  {
    label: 'Être trouvé',
    Icon: LuSearch,
    image: '/img/demo/demo-directory.png',
    title: 'Votre expertise, au bon endroit',
    story:
      'Un entrepreneur cherche un professionnel près de chez lui. Il affine sa recherche par métier, ville et compétences : votre cabinet devient visible auprès des personnes qui recherchent votre expertise.',
    caption: 'Annuaire · Recherche par profession, compétences et localisation',
    benefit: 'Une présence au-delà de votre réseau habituel.',
    alt: 'Aperçu de l’annuaire Qanoune avec ses filtres de recherche et ses profils professionnels',
  },
  {
    label: 'Espace professionnel',
    Icon: LuUser2,
    image: '/img/demo/demo-pro-profile.jpg',
    title: 'Un profil qui donne confiance',
    story:
      'La personne découvre votre parcours, vos compétences et votre présence en ligne. Depuis votre espace professionnel, vous rassemblez les informations qui permettent de mieux comprendre votre activité.',
    caption: 'Espace professionnel · Profil et présence digitale',
    benefit:
      'Fiche personnalisable qui vous permet de présenter votre cabinet de façon claire et cohérente et d’être affiché dans l’annuaire.',
    alt: 'Maquette fournie de l’espace professionnel : présentation, informations et présence digitale du cabinet',
  },
  {
    label: 'Partager son expertise',
    Icon: LuFileText,
    image: '/img/demo/demo-pro-articles.jpg',
    title: 'Votre savoir-faire prend la parole',
    story:
      'Un article éclaire une problématique rencontrée par vos futurs clients. La maquette de votre espace montre comment retrouver vos publications et leurs statuts, pour faire vivre votre présence professionnelle.',
    caption: 'Espace professionnel · Articles et publications',
    benefit: 'Des contenus pour valoriser votre expérience.',
    alt: 'Maquette fournie de la gestion des articles professionnels avec statuts publié et hors ligne',
  },
  {
    label: 'Suivre sa visibilité',
    Icon: LuBarChart3,
    image: '/img/demo/demo-pro-statistics.jpg',
    title: 'Une présence que vous pouvez observer',
    story:
      'Au fil du temps, les visites et les clics sur votre téléphone donnent des repères sur l’intérêt porté à votre cabinet. Cette maquette illustre une lecture de ces indicateurs depuis votre tableau de bord.',
    caption: 'Tableau de bord · Visites et clics sur le téléphone',
    benefit: 'Des repères et statistiques.',
    alt: 'Maquette fournie des statistiques de visites et de clics téléphoniques du cabinet',
  },
]

/** Illustrative showcase only: it never reads or writes a professional's data. */
export const ProDemo = ({ onStart }: { onStart: () => void }) => {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)
  const chapter = CHAPTERS[active] ?? CHAPTERS[0]

  useEffect(() => {
    if (
      !playing ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }
    const timer = window.setInterval(
      () => setActive((previous) => (previous + 1) % CHAPTERS.length),
      10000,
    )
    return () => window.clearInterval(timer)
  }, [playing])

  const select = (index: number) => {
    setActive(index)
    setPlaying(false)
  }

  return (
    <section
      id='demo-professionnelle'
      aria-labelledby='demo-title'
      className='bg-secondary/50 py-14 md:py-20'
    >
      <div className='mx-auto max-w-6xl px-4 md:px-6'>
        <div className='mx-auto max-w-3xl text-center'>
          <p className='text-sm font-medium text-primary'>
            Votre cabinet, côté Qanoune
          </p>
          <h2 id='demo-title' className='h2-title mt-3'>
            De la première recherche à votre visibilité
          </h2>
          <p className='mt-5 text-muted-foreground'>
            Un parcours professionnel en quatre étapes, de l’annuaire à votre
            tableau de bord.
          </p>
        </div>

        <div className='mt-10 flex items-center justify-between gap-4'>
          <span className='text-sm font-semibold text-primary'>
            0{active + 1} / 04
          </span>
          <div className='flex gap-2'>
            <Button
              variant='outline'
              size='icon'
              aria-label='Étape précédente'
              onClick={() =>
                select((active + CHAPTERS.length - 1) % CHAPTERS.length)
              }
            >
              <LuArrowLeft className='size-4' />
            </Button>
            <Button
              variant='outline'
              size='icon'
              aria-label={
                playing
                  ? 'Mettre la démonstration en pause'
                  : 'Lire la démonstration'
              }
              onClick={() => setPlaying(!playing)}
            >
              {playing ? (
                <LuPause className='size-4' />
              ) : (
                <LuPlay className='size-4' />
              )}
            </Button>
            <Button
              variant='outline'
              size='icon'
              aria-label='Étape suivante'
              onClick={() => select((active + 1) % CHAPTERS.length)}
            >
              <LuArrowRight className='size-4' />
            </Button>
          </div>
        </div>
        <div
          className='mt-5 min-h-48 sm:min-h-40 md:min-h-36'
          aria-live={playing ? 'off' : 'polite'}
        >
          <h3 className='h3-title text-primary-deep'>{chapter.title}</h3>
          <p className='mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base'>
            {chapter.story}
          </p>
        </div>

        <div
          className='mx-auto mt-5 max-w-5xl'
          aria-label='Aperçu dans un ordinateur'
        >
          <div className='mx-auto w-[92%] overflow-hidden rounded-t-2xl border-[10px] border-border bg-card shadow-card md:border-[16px]'>
            <div className='flex h-7 items-center justify-center border-b bg-secondary text-[10px] font-medium text-primary-deep sm:text-xs'>
              Qanoune · {active === 0 ? 'Annuaire' : 'Espace professionnel'}
            </div>
            <div className='aspect-[3/2] overflow-hidden bg-card'>
              <img
                key={chapter.image}
                src={chapter.image}
                alt={chapter.alt}
                className='h-full w-full object-cover object-top'
              />
            </div>
          </div>
          <div className='h-4 rounded-b-[50%] border-t border-muted-foreground/20 bg-border shadow-card md:h-6'>
            <div className='mx-auto h-1.5 w-1/5 rounded-b-lg bg-muted-foreground/20 md:h-2' />
          </div>
        </div>
        <p className='mt-4 text-center text-xs text-muted-foreground'>
          {chapter.caption}
        </p>
        <p className='mt-2 text-center text-xs text-muted-foreground'>
          Démonstration illustrative · Captures et maquettes · Données
          d’exemple, sans garantie de résultats.
        </p>

        <div
          role='tablist'
          aria-label='Parcours professionnel'
          className='mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4'
        >
          {CHAPTERS.map((item, index) => (
            <Button
              key={item.label}
              role='tab'
              aria-selected={active === index}
              variant='outline'
              onFocus={() => select(index)}
              onClick={() => select(index)}
              className={cx(
                'h-auto min-h-36 flex-col whitespace-normal rounded-lg p-4 text-center',
                active === index
                  ? 'border-primary bg-primary-soft shadow-card'
                  : 'bg-card',
              )}
            >
              <span
                className={cx(
                  'grid size-10 shrink-0 place-items-center rounded-full',
                  active === index
                    ? 'bg-gold/20 text-primary'
                    : 'bg-secondary text-muted-foreground',
                )}
              >
                <item.Icon className='size-5' />
              </span>
              <span className='mt-2 text-sm font-semibold text-primary-deep'>
                {item.label}
              </span>
              <span className='text-xs font-normal leading-relaxed text-muted-foreground'>
                {item.benefit}
              </span>
            </Button>
          ))}
        </div>
        <div className='mt-9 flex flex-wrap justify-center gap-3'>
          <Button size='lg' className='rounded-full' onClick={onStart}>
            Créer mon profil professionnel <LuArrowRight className='size-4' />
          </Button>
          <LinkButton
            href='/annuaire'
            variant='outline'
            size='lg'
            className='rounded-full'
          >
            Découvrir l’annuaire
          </LinkButton>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ partners */

type Partner = {
  nom: string
  type: string
  description?: string
  logo?: string
  logoMonochrome?: boolean
}

const PARTENAIRES: Partner[] = [
  {
    nom: 'AEMADA',
    type: 'Association',
    description: 'Association Euro-Maghreb des Avocats de Droit des Affaires',
  },
  {
    nom: 'JuridiLab',
    type: 'Legaltech',
    description:
      "Laboratoire d'innovation juridique : formations, ateliers pratiques et accompagnement des professionnels du droit vers les outils numériques.",
    logo: '/img/partners/juridilab.svg',
  },
  {
    nom: 'IMZA',
    type: 'Confiance numérique',
    description:
      'Plateforme algérienne de confiance numérique : signature électronique, horodatage et sécurisation des échanges et des documents.',
    logo: '/img/partners/imza.svg',
  },
  {
    nom: 'Cybears',
    type: 'Cybersécurité',
    description:
      'Spécialiste de la sécurité numérique : audit, protection des données et accompagnement des organisations face aux risques cyber.',
    logo: '/img/partners/cybears.svg',
    logoMonochrome: true,
  },
  {
    nom: 'Juridoc',
    type: 'Recherche juridique IA',
    description:
      "Plateforme tunisienne de recherche juridique augmentée par l'IA : législation consolidée, veille réglementaire et analyse de conformité contractuelle.",
    logo: '/img/partners/juridoc.png',
  },
  {
    nom: 'AXA',
    type: 'Assurance',
    description:
      "Groupe international d'assurance et de gestion d'actifs : protection des personnes, des biens et des entreprises.",
    logo: '/img/partners/axa.svg',
  },
  {
    nom: 'Odoo',
    type: 'Logiciel de gestion',
    description:
      'Suite de logiciels de gestion open source : comptabilité, facturation, CRM et outils de pilotage pour cabinets et entreprises.',
    logo: '/img/partners/odoo.svg',
  },
]

export const Partners = () => (
  <section className='mx-auto max-w-6xl px-4 py-14 md:px-6'>
    <div className='text-center'>
      <p className='text-sm font-medium text-primary'>
        Je découvre l’Écosystème
      </p>
      <h2 className='h2-title mt-2'>Legaltech et institutions partenaires</h2>
      <p className='mx-auto mt-3 max-w-2xl text-muted-foreground'>
        Qanoune s&apos;appuie sur un réseau de partenaires technologiques et
        institutionnels pour offrir aux cabinets les meilleurs outils et
        opportunités.
      </p>
    </div>

    <div className='mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {PARTENAIRES.map((partner) => (
        <div
          key={partner.nom}
          className='flex flex-col items-center rounded-lg border border-border bg-card p-6 text-center shadow-card'
        >
          <div className='flex h-28 w-full items-center justify-center rounded-lg bg-secondary p-4 text-primary'>
            {partner.logo ? (
              <img
                src={partner.logo}
                alt={`Logo ${partner.nom}`}
                width={192}
                height={80}
                loading='lazy'
                className={cx(
                  'h-20 w-full max-w-48 object-contain',
                  partner.logoMonochrome && 'brightness-0',
                )}
              />
            ) : (
              <span className='text-lg font-bold'>{partner.nom}</span>
            )}
          </div>
          <p className='mt-4 text-sm text-muted-foreground'>
            {partner.description ?? partner.type}
          </p>
        </div>
      ))}
    </div>
  </section>
)
