import React from 'react'

import ProPriceItem from './ProPriceItem'
import SectionTitle from '../Section/SectionTitle'

type PriceData = {
  id: string
  title: string[]
  subtitle: string
  services: string[]
}
type Props = {
  title: string
  subtitle?: string
  priceData?: PriceData[]
  tClass?: string
}

const ProPriceSection = ({ title, subtitle, priceData, tClass }: Props) => {
  return (
    <section className='price_area sec_pad'>
      <div className='container custom_container p0'>
        <SectionTitle
          sClass='hosting_title text-center'
          Title={title}
          TitleP={subtitle}
          tClass={tClass}
        />
        <div className='price_content'>
          <div className='row m-5'>
            {priceData?.map((item, index) => (
              <ProPriceItem
                key={item.id}
                index={index}
                title={item.title}
                subtitle={item.subtitle}
                services={item.services}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
export default ProPriceSection
