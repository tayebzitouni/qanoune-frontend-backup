import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { connect } from 'react-redux'

import CustomModal from '@/components/UI/CustomModal'
import Preloader from '@/components/UI/Preloader'
import {
  mapDispatchToProps,
  mapStateToProps,
} from '@/stores/services/mapToProps'

import ServiceOfferForm from './ServiceOfferForm/ServiceOfferForm'

const ServiceOffer = ({
  onFetchClientPlans,
  createClientStatus,
  clientPlans,
  client,
  onCreateClient,
}) => {
  const [open, setOpen] = React.useState(false)
  const router = useRouter()

  const { plan } = router.query

  const onOpenModal = () => {
    setOpen(true)
  }
  const onCloseModal = () => {
    setOpen(false)
    router.push('/')
    window.location.reload()
  }

  useEffect(() => {
    onFetchClientPlans({
      // type: 'client',
      orderBy: 'price',
    })
  }, [onFetchClientPlans])

  return (
    <>
      {clientPlans ? (
        <ServiceOfferForm
          clientPlans={clientPlans}
          onCreateClient={onCreateClient}
          client={client}
          createClientStatus={createClientStatus}
          onOpenModal={onOpenModal}
          defaultPlan={plan}
        />
      ) : (
        <Preloader />
      )}

      <CustomModal
        status='success'
        title='Demande envoyé'
        subtitle={``}
        content={`Votre demande d&apos;aide juridique est envoyée avec succès`}
        open={open}
        onClose={onCloseModal}
      />
    </>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(ServiceOffer)
