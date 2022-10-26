import { useEffect } from 'react'
import { connect } from 'react-redux'
import {
  mapStateToProps,
  mapDispatchToProps,
} from 'src/stores/services/mapToProps'
import Features from 'src/components/Features/Features'
import PriceList from 'src/components/Pricing/PriceList'

const Service = ({ onFetchClientPlans, clientPlans }) => {
  useEffect(() => {
    onFetchClientPlans({
      type: 'client',
      orderBy: 'rank',
    })
  }, [onFetchClientPlans, clientPlans])

  return (
    <>
      <Features />
      <section className='sec_pad blue_background2'>
        <div className='price_content price_content_two mt-20'>
          <div className='hosting_title text-center'>
            <h2 className={`f_p f_size_30 l_height50 f_400`}>
              Abonnements <b>Qanoune</b>
            </h2>
          </div>
          <PriceList clientPlans={clientPlans} />
        </div>
      </section>
    </>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(Service)
