import Link from 'next/link'
import React from 'react'
import {
  LuArrowRight,
  LuBriefcase,
  LuBuilding2,
  LuHeart,
  LuLandmark,
  LuPlaneTakeoff,
} from 'react-icons/lu'

/*
 * Each subject sends the visitor to the real directory, searching on a
 * keyword that appears in the matching skill name (the directory search is a
 * substring match over name, profession, city, country and skill), or to the
 * existing e-consultation booking. No page here is invented.
 */
type Subject = {
  title: string
  Icon: React.ComponentType<{ 'aria-hidden'?: 'true' }>
  keyword: string
  topics: string[]
  cta: { label: string; href: string }
}

const SUBJECTS: Subject[] = [
  {
    title: 'Famille',
    Icon: LuHeart,
    keyword: 'famille',
    topics: [
      'Divorce et séparation',
      'Autorité parentale',
      'Pension alimentaire',
      'Succession et donation',
    ],
    cta: { label: 'Comprendre mes droits', href: '/service' },
  },
  {
    title: 'Travail',
    Icon: LuBriefcase,
    keyword: 'social',
    topics: [
      'Licenciement',
      'Rupture conventionnelle',
      'Harcèlement au travail',
      'Contentieux prud’homal',
    ],
    cta: { label: 'Voir mes options', href: '/service' },
  },
  {
    title: 'Entreprise',
    Icon: LuBuilding2,
    keyword: 'sociétés',
    topics: [
      'Création de société',
      'Rédaction de contrats',
      'Facture impayée',
      'Litige entre associés',
    ],
    cta: { label: 'Sécuriser mon activité', href: '/reservation' },
  },
  {
    title: 'Étrangers',
    Icon: LuPlaneTakeoff,
    keyword: 'étrangers',
    topics: [
      'Titre de séjour',
      'Demande de nationalité',
      'Regroupement familial',
      'Autorisation de travail',
    ],
    cta: { label: 'Mes recours', href: '/reservation' },
  },
  {
    title: 'Immobilier & fiscal',
    Icon: LuLandmark,
    keyword: 'immobilier',
    topics: [
      'Achat immobilier',
      'Bail et location',
      'Redressement fiscal',
      'Bilan comptable',
    ],
    cta: { label: 'Être accompagné', href: '/reservation' },
  },
]

const SubjectsSection = () => (
  <section className='ac_subjects'>
    <div className='ac_wrap'>
      <h2 className='ac_h2'>Trouvez une réponse à votre problème juridique</h2>
      <p className='ac_lede'>
        Choisissez votre sujet : nous vous orientons vers le bon service ou le
        bon professionnel vérifié.
      </p>
      <div className='ac_subjects_grid'>
        {SUBJECTS.map(({ title, Icon, keyword, topics, cta }) => (
          <article className='ac_subject' key={title}>
            <span className='ac_subject_icon'>
              <Icon aria-hidden='true' />
            </span>
            <p className='ac_subject_title'>{title}</p>
            <ul className='ac_subject_list'>
              {topics.map((topic) => (
                <li key={topic}>
                  <Link
                    href={{ pathname: '/annuaire', query: { search: keyword } }}
                  >
                    <a>{topic}</a>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={cta.href}>
              <a className='ac_subject_cta'>
                {cta.label} <LuArrowRight aria-hidden='true' />
              </a>
            </Link>
          </article>
        ))}
      </div>
    </div>
  </section>
)

export default SubjectsSection
