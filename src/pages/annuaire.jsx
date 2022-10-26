import Head from 'next/head'
import { useRouter } from 'next/router'
import Layout from 'src/Layouts/Layout'
import AccountListWidget from 'src/widgets/AccountListWidget'
import SearchWidget from 'src/widgets/SearchWidget'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOST}${router.asPath}`
  const classes = {
    form: 'row search_form text-center',
    group: 'form-group',
    select: 'form-control select-css',
    btnWrap: 'btn-small-flex',
  }
  return (
    <>
      <Head>
        <meta property='og:locale' content='fr_FR' />
        <meta property='og:type' content='website' />
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>Annuaires professionnels</title>
        <meta
          property='og:title'
          content='Qanoune.com: Annuaires professionnels'
        />
        <meta
          property='twitter:title'
          content='Qanoune.com: Annuaires professionnels'
        />

        <meta property='og:description' content='Annuaires professionnels' />
        <meta
          property='twitter:description'
          content='Annuaires professionnels'
        />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <section className='directory_area'>
        <div className='text-center'>
          <div className='breadcrumb_content text-center'>
            <SearchWidget classes={classes} />
          </div>
        </div>
      </section>
      <AccountListWidget />
    </>
  )
}

Page.getLayout = (page) => {
  return (
    <Layout
      mClass='menu_four white_navbar'
      cClass='custom_container p0'
      nClass='mr-auto ml-auto'
      hbtnClass='menu_cus'
    >
      {page}
    </Layout>
  )
}

export default Page
