import { Fade } from 'react-awesome-reveal'
import { TextLoop } from 'react-text-loop-next'
import SearchWidget from 'src/widgets/SearchWidget'
import { useNavigate } from 'react-router-dom'

const HomeBannerWidget = () => {
  const classes = {
    form: 'search-box mt-4 mb-4',
    group: 'inline-div',
    select: 'select-css',
    btnWrap: 'inline-btn-div',
  }

  const navigate = useNavigate()

  const onFiltersSet = () => {
    navigate('/Annuaire')
  }
  return (
    <section className='hosting_banner_area'>
      <div className='container'>
        <div className='row'>
          <div className='col-lg-12'>
            <div className='hosting_content'>
              <Fade>
                <h1 className='text-white f_500 f_size_50'>
                  Cabinet Digital&nbsp;
                  <span className='pink_header_underline'>
                    &nbsp; Euro-Maghreb&nbsp;
                  </span>
                </h1>
                <h2 className='wow fadeInUp mb-3' data-wow-delay='0.3s'>
                  Trouvez en ligne&nbsp;
                  <TextLoop className='text-orange'>
                    <span>Avocat</span>
                    <span>Huissier</span>
                    <span>Notaire</span>
                    <span>E-Comptable</span>
                  </TextLoop>
                  &nbsp; dont vous avez besoin
                </h2>
              </Fade>
              <Fade>
                <div>
                  <SearchWidget classes={classes} onFiltersSet={onFiltersSet} />
                </div>
              </Fade>
              <Fade>
                <p className='text-white mt-2 f_300 opacity_50'>
                  * C’est simple, gratuit et sans inscription
                </p>
              </Fade>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HomeBannerWidget
