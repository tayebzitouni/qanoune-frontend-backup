import CustomNavbar from 'src/components/UI/CustomNavbar'
import Footer from 'src/components/Footer/Footer'
import { Helmet } from 'react-helmet-async'
import AccountListWidget from 'src/widgets/AccountListWidget'
import SearchWidget from 'src/widgets/SearchWidget'

const DirectoryPage = () => {
  const classes = {
    form: 'row search_form text-center',
    group: 'form-group',
    select: 'form-control select-css',
    btnWrap: 'btn-small-flex',
  }
  return (
    <div className='body_wrapper'>
      <Helmet>
        <title>Annuaires Professionnel</title>
        <meta name='description' content={'Annuaires Professionnel'} />
      </Helmet>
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
