import { Helmet } from 'react-helmet-async'
import { FaArrowLeft } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import Footer from '../components/Footer/Footer'
import CustomNavbar from '../components/UI/CustomNavbar'

const NotFound = () => (
  <div className='body_wrapper'>
    <Helmet>
      <meta name='prerender-status-code' content='404' />
    </Helmet>
    <CustomNavbar hbtnClass='new_btn' />
    <section className='error_two_area'>
      <div className='container flex'>
        <div className='error_content_two text-center'>
          <img src='/img/error.png' alt='404 not found' />
          <h2>Cette page n'existe pas.</h2>
          <div>
            <Link to='/' className='btn_three'>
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
