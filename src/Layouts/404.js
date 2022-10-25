import Head from 'next/head'
import { FaArrowLeft } from 'react-icons/fa'
import Link from 'next/link'
import Footer from '../components/Footer/Footer'
import CustomNavbar from '../components/UI/CustomNavbar'

const NotFound = () => (
  <div className='body_wrapper'>
    <Head>
      <meta name='prerender-status-code' content='404' />
    </Head>
    <CustomNavbar hbtnClass='new_btn' />
    <section className='error_two_area'>
      <div className='container flex'>
        <div className='error_content_two text-center'>
          <img src='/img/error.png' alt='404 not found' />
          <h2>Cette page n'existe pas.</h2>
          <div>
            <Link href='/' className='btn_three'>
              <FaArrowLeft /> Retour à l'accueil
            </Link>
          </div>
        </div>
      </div>
    </section>
    <Footer />
  </div>
)
export default NotFound
