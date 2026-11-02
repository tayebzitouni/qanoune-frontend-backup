import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React, { useState } from 'react'
import {
  LuLayoutGrid,
  LuRows,
  LuSearch,
  LuSlidersHorizontal,
  LuX,
} from 'react-icons/lu'

import api from '@/api'
import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'
import { ListResponse, Pager } from '@/api/models/filters'
import { Listing, ListingSearch } from '@/api/models/listing'
import { Product } from '@/api/models/product'
import { DemoQuery, searchDemo } from '@/components/Annuaire/demoProfessionals'
import EServicesAside from '@/components/Annuaire/EServicesAside'
import FiltersPanel, {
  AnnuaireFilters,
  hasSkillFilter,
} from '@/components/Annuaire/FiltersPanel'
import OrientationCta from '@/components/Annuaire/OrientationCta'
import ProCard from '@/components/Annuaire/ProCard'
import ListPager from '@/components/Footer/ListPager'
import {
  OrientationQuestion,
  questionsFromProduct,
} from '@/components/Orientation/questionnaire'
import { DEFAULT_PAGE_SIZE } from '@/utils'

/*
 * Annuaire listing.
 *
 * Design ported from the Qanoune Connect export (routes/annuaire.index.tsx),
 * replacing the previous breadcrumb + select-row + ListItem layout.
 *
 * The data layer is deliberately untouched: filters and paging remain query
 * params resolved by getServerSideProps, so the 164 listings still come from the
 * API a page at a time. The export filtered its demo array in the browser, which
 * would have meant either loading every professional up front or sorting one
 * page and calling it a sort.
 */

type Props = {
  results: ListResponse<Listing>
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  skills: FlatSkill[]
  orientationQuestions: OrientationQuestion[]
  orientationProfessionals: Listing[]
}

/** Query keys this page owns, so unrelated ones survive a filter change. */
const FILTER_KEYS = ['speciality', 'skill', 'country', 'city'] as const

const labelFor = (
  key: keyof AnnuaireFilters,
  slug: string,
  props: Props,
): string => {
  const pools: Record<
    keyof AnnuaireFilters,
    { slug: string; displayName: string }[]
  > = {
    speciality: props.professions,
    skill: props.skills,
    country: props.countries,
    city: props.cities,
  }
  return pools[key]?.find((o) => o.slug === slug)?.displayName ?? slug
}

const Page = (props: Props) => {
  const {
    results,
    countries,
    cities,
    professions,
    skills,
    orientationQuestions,
    orientationProfessionals,
  } = props
  const { items: listings, count } = results

  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [view, setView] = useState<'grid' | 'list'>('grid')

  const query = router.query as Record<string, string>
  const filters: AnnuaireFilters = {
    speciality: query.speciality ?? '',
    skill: hasSkillFilter(query.speciality) ? query.skill ?? '' : '',
    country: query.country ?? '',
    city: query.city ?? '',
  }
  const term = query.search ?? ''

  /**
   * Apply a change to the URL.
   *
   * An empty value drops its parameter rather than sending `?city=`: the API
   * treats a present-but-empty filter as a real one and matches nothing, which
   * is the shape of the "all" bug that returned 0 results instead of 164.
   * Always back to page 1 — page 4 of the previous filter is meaningless.
   */
  const apply = (patch: Record<string, string>) => {
    const next: Record<string, string> = { ...query, ...patch }
    Object.keys(next).forEach((k) => {
      if (!next[k]) delete next[k]
    })
    delete next.page
    router.push({ pathname: '/annuaire', query: next })
  }

  const chips = FILTER_KEYS.filter((k) => filters[k]).map((k) => ({
    key: k,
    label: labelFor(k, filters[k], props),
  }))
  if (term) chips.unshift({ key: 'search' as never, label: `« ${term} »` })

  const clearAll = () => router.push({ pathname: '/annuaire' })

  const panel = (
    <FiltersPanel
      filters={filters}
      professions={professions}
      skills={skills}
      countries={countries}
      cities={cities}
      onChange={(patch) => {
        apply(patch as Record<string, string>)
        setDrawerOpen(false)
      }}
    />
  )

  // Same content in the desktop card and the mobile drawer, as in the export.
  const panelBody = (
    <>
      <p className='ann_filters_title'>Affiner la recherche</p>
      {panel}
      <hr className='ann_sep' />
      <EServicesAside />
    </>
  )

  return (
    <>
      <Head>
        <meta property='og:locale' content='fr_FR' />
        <meta property='og:type' content='website' />
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>
          Annuaire des professionnels du droit et du chiffre | Qanoune
        </title>
        <meta
          name='description'
          content='Recherchez un avocat, notaire, huissier ou e-comptable vérifié en Algérie, Tunisie, Maroc, France et Belgique. Filtrez par profession, compétence, pays et ville.'
        />
        <meta
          property='og:title'
          content='Annuaire Qanoune — avocats, notaires, huissiers, e-comptables'
        />
        <meta
          property='og:description'
          content='Des professionnels vérifiés sur toute la zone Euro-Maghreb.'
        />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>

      <div className='ann_page'>
        <section className='ann_hero'>
          <div className='ann_wide'>
            <h1>
              <span className='qa_highlight'>
                <span>Annuaire</span>
              </span>{' '}
              des professionnels du droit et du chiffre
            </h1>
            <p className='ann_hero_lead'>
              Avocats, notaires, huissiers, commissaires aux comptes et
              e-comptables sur toute la zone Euro-Maghreb.
            </p>

            <form
              className='ann_search'
              onSubmit={(e) => {
                e.preventDefault()
                const input = e.currentTarget.elements.namedItem(
                  'search',
                ) as HTMLInputElement | null
                apply({ search: input?.value.trim() ?? '' })
              }}
            >
              <LuSearch />
              {/*
                The parameter is `search`, not `name`: AccountSearch types a
                `name` field, but /accounts/search only reads `search` — it
                LIKEs it against firstName and lastName. Sending `name` returned
                every listing, which reads as a search box that does nothing.

                Submitted rather than applied per keystroke: every change is a
                server round trip, so typing would fire one request per letter.
              */}
              <input
                name='search'
                defaultValue={term}
                placeholder='Nom, compétences, ville…'
                aria-label="Rechercher dans l'annuaire"
              />
            </form>
          </div>
        </section>

        <div className='ann_body'>
          <div className='ann_layout'>
            <aside className='ann_aside'>
              <div className='ann_filters_card'>{panelBody}</div>
            </aside>

            <div>
              <div className='ann_results_head'>
                <div className='ann_tools'>
                  <button
                    type='button'
                    className='qa_btn is_outline ann_filters_trigger'
                    onClick={() => setDrawerOpen(true)}
                  >
                    <LuSlidersHorizontal /> Filtres
                  </button>

                  <div className='ann_view_toggle'>
                    <button
                      type='button'
                      className={`ann_view_btn${view === 'grid' ? ' is_active' : ''}`}
                      aria-label='Vue grille'
                      aria-pressed={view === 'grid'}
                      onClick={() => setView('grid')}
                    >
                      <LuLayoutGrid />
                    </button>
                    <button
                      type='button'
                      className={`ann_view_btn${view === 'list' ? ' is_active' : ''}`}
                      aria-label='Vue liste'
                      aria-pressed={view === 'list'}
                      onClick={() => setView('list')}
                    >
                      <LuRows />
                    </button>
                  </div>
                </div>
              </div>

              {chips.length > 0 && (
                <div className='ann_chips'>
                  {chips.map((c) => (
                    <button
                      key={c.key}
                      type='button'
                      className='ann_chip'
                      onClick={() => apply({ [c.key]: '' })}
                    >
                      {c.label} <LuX />
                    </button>
                  ))}
                  <button
                    type='button'
                    className='ann_clear'
                    onClick={clearAll}
                  >
                    Tout effacer
                  </button>
                </div>
              )}

              {listings?.length ? (
                <>
                  <div
                    className={`ann_grid${view === 'grid' ? ' is_grid' : ''}`}
                  >
                    {listings.map((listing) => (
                      <ProCard
                        key={listing.id}
                        listing={listing}
                        layout={view}
                      />
                    ))}
                  </div>
                  <div className='ann_pager'>
                    <ListPager itemCount={count} />
                  </div>
                </>
              ) : (
                <div className='ann_empty'>
                  <p className='ann_empty_title'>Aucun professionnel trouvé</p>
                  <p className='ann_empty_text'>
                    Élargissez votre recherche, ou laissez-nous vous orienter
                    vers le bon professionnel.
                  </p>
                  <div className='ann_empty_actions'>
                    <button
                      type='button'
                      className='qa_btn is_outline'
                      onClick={clearAll}
                    >
                      Réinitialiser les filtres
                    </button>
                    <Link href='/orientation'>
                      <a className='qa_btn is_primary'>
                        Demander une E-Orientation
                      </a>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <OrientationCta
          questions={orientationQuestions}
          professionals={orientationProfessionals}
          countries={countries}
          cities={cities}
        />
      </div>

      {drawerOpen && (
        <>
          <div
            className='ann_drawer_backdrop'
            role='presentation'
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className='ann_drawer'
            role='dialog'
            aria-modal='true'
            aria-label='Filtres'
          >
            <div className='ann_drawer_head'>
              <p>Filtres</p>
              <button
                type='button'
                className='ann_drawer_close'
                aria-label='Fermer les filtres'
                onClick={() => setDrawerOpen(false)}
              >
                <LuX />
              </button>
            </div>
            {panelBody}
          </div>
        </>
      )}
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  const [countries, professions, productResults] = await Promise.all([
    api.getCountries(),
    api.getProfessions(),
    api
      .getProducts({ orderBy: 'rank', order: 'asc' })
      .catch(() => ({ items: [] as Product[], count: 0, pageCount: 0 })),
  ])
  // A competence left in the URL from before the profession changed would
  // match nothing for a profession that has none.
  const listingQuery = { ...query }
  if (!hasSkillFilter(listingQuery.speciality as string)) {
    delete listingQuery.skill
  }
  /*
   * Keep the original Qanoune showcase profiles as the stable first entries,
   * then append the real cabinets. A cabinet is listed as soon as its account is
   * open: the administrator's approval only gives it the « Vérifié » badge
   * (isConfirmed), it no longer decides whether the cabinet appears. Fetching the
   * pool once lets the two sources share one predictable six-card pagination
   * instead of making a page occasionally contain twelve cards.
   */
  const [realResults, staticResults] = await Promise.all([
    api
      .getListings({
        ...(listingQuery as unknown as ListingSearch & Pager),
        page: 1,
        size: 500,
      })
      .catch(() => ({ items: [], count: 0, pageCount: 0 })),
    Promise.resolve(
      searchDemo({
        ...(listingQuery as DemoQuery),
        page: 1,
        size: 500,
      }),
    ),
  ])
  const allProfessionals = [...staticResults.items, ...realResults.items]
  const currentPage = Math.max(Number(query.page) || 1, 1)
  const offset = (currentPage - 1) * DEFAULT_PAGE_SIZE
  const results: ListResponse<Listing> = {
    items: allProfessionals.slice(offset, offset + DEFAULT_PAGE_SIZE),
    count: allProfessionals.length,
    pageCount: allProfessionals.length / DEFAULT_PAGE_SIZE,
  }

  const orientationProduct = productResults.items.find(
    (item) => item.slug === 'e-orientation',
  )

  return {
    props: {
      ...countries,
      ...professions,
      results,
      orientationQuestions: questionsFromProduct(orientationProduct),
      orientationProfessionals: allProfessionals.slice(0, 12),
    },
  }
}

export default Page
