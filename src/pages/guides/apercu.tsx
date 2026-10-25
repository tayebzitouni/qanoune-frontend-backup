import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'

import { Article } from '@/api/models/article'
import BlogPage from '@/components/Blog/BlogPage'
import { GuideDraft, loadGuidePreview } from '@/components/Blog/guidePreview'
import { useSession } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

/**
 * How a guide will look on the site, before it is there.
 *
 * Reads the draft the guide form stored under the id in the address (?d=…) and
 * draws it with the real article page. Nothing is published or saved by looking
 * at it; comments and sharing are not shown, since nobody can use them yet.
 */
const Page = () => {
  const router = useRouter()
  const { session } = useSession()
  const [draft, setDraft] = useState<GuideDraft | null>(null)
  const [ready, setReady] = useState(false)

  const id = typeof router.query.d === 'string' ? router.query.d : null

  useEffect(() => {
    if (!router.isReady) return
    setDraft(loadGuidePreview(id))
    setReady(true)
  }, [router.isReady, id])

  if (!ready) return null

  if (!draft) {
    return (
      <section className='sec_pad'>
        <div className='container text-center'>
          <Head>
            <title>Aperçu du guide | Qanoune</title>
            <meta name='robots' content='noindex' />
          </Head>
          <p className='f_p f_400'>
            Aucun aperçu à afficher. Ouvrez-le depuis le formulaire du guide,
            avec le bouton « Prévisualiser ».
          </p>
        </div>
      </section>
    )
  }

  const article = {
    id: 'apercu',
    slug: 'apercu',
    title: draft.title || 'Titre du guide',
    subtitle: draft.subtitle,
    content: draft.content,
    country: draft.country,
    imageUrl: draft.coverUrl,
    publishedAt: new Date().toISOString(),
    commentsCount: 0,
    comments: [],
    categories: draft.categories.map((name) => ({ displayName: name })),
    tags: draft.tags.map((name) => ({ name })),
    // The guide's own author when it is being edited; whoever is previewing a
    // new one otherwise.
    author: draft.author
      ? {
          id: draft.author.id ?? '',
          firstName: draft.author.firstName,
          lastName: draft.author.lastName,
          profession: draft.author.profession ?? '',
          description: draft.author.description ?? '',
        }
      : {
          id: session?.accountId ?? '',
          firstName: session?.firstName ?? 'Qanoune',
          lastName: session?.lastName ?? '',
          // A cabinet is shown as a professional, the team as the administrator.
          profession:
            session?.accountType === 'PRO' ? 'Cabinet partenaire' : '',
          description: '',
        },
  } as unknown as Article

  return (
    <>
      <Head>
        <title>Aperçu : {article.title} | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>
      <div className='gp_banner' role='status'>
        <span>
          <strong>Aperçu</strong> — ce guide n’est pas encore publié. Voici
          comment il apparaîtra sur le site.
        </span>
        <button
          type='button'
          className='qa_btn is_primary'
          onClick={() => {
            if (window.opener) window.close()
            else router.back()
          }}
        >
          Fermer l’aperçu
        </button>
      </div>
      <BlogPage blog={article} url='' preview />
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
