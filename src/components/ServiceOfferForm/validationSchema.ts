import * as Yup from 'yup'

import { Person } from '@/api/models/person'

export type RequestData = Person & {
  planId: string
  planSlug: string
  message: string
  acceptTerms: false
  amount: number
  meta?: Record<string, any>
}

export const validateClientInfo = Yup.object().shape({
  firstName: Yup.string().required('Ce champ est requis'),
  lastName: Yup.string().required('Ce champ est requis'),
  email: Yup.string().email('E-mail invalide').required('Ce champ est requis'),
  phoneNumber: Yup.string().required('Ce champ est requis').min(3),
  acceptTerms: Yup.bool().oneOf(
    [true],
    'Accepter les CGU/CP est requis',
  ),
  planSlug: Yup.string().required('Ce champ est requis'),
})

export const validateSingleFeature = Yup.object().shape({
  planId: Yup.string().required('Ce champ est requis'),
})
