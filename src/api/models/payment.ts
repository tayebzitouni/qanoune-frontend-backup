import { Account } from './account'
import { Model, UUID } from './common'
import { Person } from './person'
import { GlobalStatus } from '../enums/global.status.enum'
import { PaymentProvider } from '../enums/payment.provider.enum'

export interface StripeRequest {
  clientSecretKey?: string
  paymentOrderId?: string
  with3Dsecure?: boolean
  paymentIntentId?: string
  cardId?: string
}

export interface PaymentInfo {
  amount?: number
  provider?: PaymentProvider
  status?: GlobalStatus
  meta?: StripeRequest | Record<string, any>
}

export interface JobRequest {
  productId: UUID
  productSlug: string
  message?: string
  meta?: Record<string, any>
}

export interface ProductRequest {
  client: Person
  job: JobRequest
  payment: PaymentInfo
  acceptTerms: boolean
}

export interface PaymentRequest {
  account: Account
  payment: JobRequest
  paylogId: UUID
}

interface StripeResponse {
  clientSecretKey?: string
  paymentIntentId?: string
  paymentOrderId?: string
}

export interface PaymentResponse {
  provider: PaymentProvider
  providerCode: string
  status: GlobalStatus
  transactionId: UUID
  accountId?: UUID
  providerMeta: StripeResponse | Record<string,string>
}
