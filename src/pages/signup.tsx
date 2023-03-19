
import { GetServerSideProps } from 'next'
import { useRef, useState } from 'react'
import { FaArrowDown } from 'react-icons/fa'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { FlatCountry, FlatCity, FlatProfession } from '@/api/models/common'
import { Product } from '@/api/models/product'
import ProPriceSection from '@/components/Pricing/ProPriceSection'
import SectionMedia from '@/components/Section/SectionMedia'
import SignupForm from '@/components/SignupForm/SignupForm'
import CustomModal from '@/components/UI/CustomModal'
import Layout from '@/Layouts/Layout'

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  plans: Product[]
}

const Page = (props: Props) => {
  const { cities, professions, plans, countries } = props
  const [modal, setModal] = useState<boolean>(false)
  const down = useRef(null)

  const scrollDown = () => {
    down.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <section className='sign_up_area pad_top_100'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-4'>
              <div className='sign_info_content'>
                <h2 className='f_p f_400 f_size_50 mb-30 text-orange'>
                  Bienvenue!
                </h2>
                <h4 className='f_400 f_size_24 l_height40'>
                  <b>Trois plans d&apos;adhésion</b> sont destinés aux
                  professionnels du droit et du chiffre
                </h4>
                <p className='f_p f_400 f_size_14 mt-30'>
                  <span className='text-orange'>*</span> L’inscription est
                  strictement réservée à cette catégorie
                  <br />
                </p>
                <div className='scroll_down' onClick={scrollDown}>
                  <div className='arrow_circle'>
                    <FaArrowDown />
                  </div>
                  <h5>Scroll down</h5>
                </div>
              </div>
            </div>
            {/* Form Comes HERE */}
            <SignupForm
              plans={plans}
              professions={professions}
              countries={countries}
              cities={cities}
            />
          </div>
        </div>
      </section>
      <SectionMedia scrollDown={down} />
      <ProPriceSection
        title="Plans d'adhésion à destination des professionnels du droit et du chiffre"
        tClass={'no_word_break'}
      />
      <CustomModal
        status='success'
        title='Inscription enregistrée'
        content={` Votre inscription a bien été enregistrée. 
        Veuillez patienter jusqu'à la validation de vos informations par l&apos;administrateur. 
        Un e-mail de confirmation vous sera envoyé une fois votre compte validé. `}
        open={modal}
        onClose={() => {
          setModal(true)
        }}
      />
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const countries = await api.getCountries()
  const professions = await api.getProfessions()
  const productResults = await api.getProducts({ market: AccountType.PRO })
  return {
    props: { ...countries, ...professions, plans: productResults.items },
  }
}

Page.getLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
      bgClass='blue_background'
    >
      {page}
    </Layout>
  )
}

export default Page
