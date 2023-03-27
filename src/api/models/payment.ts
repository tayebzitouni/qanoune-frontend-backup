import { Account } from './account'
import { Model, UUID } from './common'
import { Person } from './person'
import { GlobalStatus } from '../enums/global.status.enum'
import { PaymentProvider } from '../enums/payment.provider.enum'

export interface JobRequest extends Model {
  productId?: UUID
  productSlug?: string
  amount: number
  message: string
  meta: { [name: string]: unknown }
}

export interface ProductRequest {
  client: Person
  payment: JobRequest
}

export interface PaymentRequest {
  account: Account
  payment: JobRequest
  paylogId: UUID
}

export interface PaymentResponse {
  provider: PaymentProvider
  providerCode: string
  status: GlobalStatus
  transactionId: UUID
  accountId: UUID
  providerMeta: { [name: string]: unknown }
}
