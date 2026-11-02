import { Account } from './account'
import { UUID } from './common'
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
  meta?: StripeRequest | Record<string, string>
}

export interface JobRequest {
  productId: UUID
  message?: string
  meta?: Record<string, string>
}

export interface ProductRequest {
  client: Person & {
    country?: string
    city?: string
    password?: string
    confirmPassword?: string
  }
  job: JobRequest
  payment: PaymentInfo
  acceptTerms: boolean
  /** The privacy policy has its own box (acceptTerms is the CGU alone on screen). */
  acceptPrivacy?: boolean
  acceptSales?: boolean
}

export interface CheckoutResponse {
  checkoutUrl: string
  accountId?: UUID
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
  providerMeta: StripeResponse | Record<string, string>
}
