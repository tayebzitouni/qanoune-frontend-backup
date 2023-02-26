import Head from 'next/head'

import Footer from '@/components/Footer/Footer'
import CustomNavbar from '@/components/UI/CustomNavbar'
import AccountListWidget from '@/widgets/AccountListWidget'
import SearchWidget from '@/widgets/SearchWidget'

const DirectoryPage = () => {
  const classes = {
    form: 'row search_form text-center',
    group: 'form-group',
    select: 'form-control select-css',
    btnWrap: 'btn-small-flex',
  }
  return (
    <div className='body_wrapper'>
      <Head>
        <title>Annuaires Professionnel</title>
        <meta name='description' content={'Annuaires Professionnel'} />
      </Head>
      <CustomNavbar
        mClass='menu_four white_navbar'
        cClass='custom_container p0'
        nClass='mr-auto ml-auto'
        hbtnClass='menu_cus'
      />
      <section className='directory_area'>
        <div className='text-center'>
          <div className='breadcrumb_content text-center'>
            <SearchWidget classes={classes} />
          </div>
        </div>
      </section>
      <AccountListWidget />
      <Footer />
    </div>
  )
}

export default DirectoryPage
