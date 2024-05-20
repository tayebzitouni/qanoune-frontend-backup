import { Model, UUID } from './common'
import { GlobalStatus } from '../enums/global.status.enum'
import { PaymentProvider } from '../enums/payment.provider.enum'
import ProductType from '../enums/product.type.enum'

export interface PayLog extends Model {
  accountId: UUID
  service: ProductType
  reference: UUID
  provider: PaymentProvider
  providerId?: string
  providerPayload?: Record<string, object>
  status?: GlobalStatus
}

export interface PayLogSearch {
  name?: string
}
