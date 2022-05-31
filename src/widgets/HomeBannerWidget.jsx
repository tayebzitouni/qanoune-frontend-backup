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
                <h1 className='text-white f_500 f_size_40'>
                  Cabinet Juridique Digital&nbsp;
                  <span className='pink_header_underline'>
                    &nbsp;Accès pour tous&nbsp;
                  </span>
                </h1>
                <h4
                  className='text-white mb-2 f_size_25'
                  style={{ marginTop: '20px' }}
                >
                  <span className='split-on-sm'>Toutes vos démarches</span>
                  <span className='bold split-on-sm'>
                    <b>&nbsp;100% en ligne,&nbsp;</b>
                  </span>
                  <span className='split-on-sm'>sans vous déplacer.</span>
                </h4>
                <h5
                  className='wow text-white fadeInUp mb-3 opacity_60'
                  data-wow-delay='0.3s'
                  style={{ marginTop: '30px' }}
                >
                  <span className='split-on-sm'>
                    Trouvez en ligne&nbsp;
                    <TextLoop className='text-orange'>
                      <span>Avocat</span>
                      <span>Huissier</span>
                      <span>Notaire</span>
                      <span>E-Comptable</span>
                    </TextLoop>
                  </span>
                  <span className='split-on-sm'>
                    &nbsp; dont vous avez besoin
                  </span>
                </h5>
              </Fade>
              <Fade>
                <div className='homepage-search'>
                  <SearchWidget classes={classes} onFiltersSet={onFiltersSet} />
                </div>
              </Fade>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HomeBannerWidget
