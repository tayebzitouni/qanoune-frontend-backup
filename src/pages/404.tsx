import Head from 'next/head'
import React from 'react'

import Breadcrumb from '@/components/Section/Breadcrumb'

const Page = () => (
  <>
    <Head>
      <title>Page introuvable</title>
    </Head>
    <Breadcrumb
      breadcrumbClass='breadcrumb_area'
      title='Page <b>introuvable</b>'
    />
    <section className='blog_area_two sec_pad'>
      <div className='container'>
        <div className='row'>
          <div className='col-12'>
            <h5 className='blog_subtitle text-center'>
              Cette page n&apos;existe pas
            </h5>
          </div>
        </div>
      </div>
    </section>
  </>
)

export default Page
