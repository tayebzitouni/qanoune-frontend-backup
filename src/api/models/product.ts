
import { Model, UUID } from './common'
import { Upload } from './upload'
import AccountType from '../enums/account.type.enum'
import Addon from '../enums/addon.enum'
import { PaymentProvider } from '../enums/payment.provider.enum'
import ProductType from '../enums/product.type.enum'
import RestrictedPolicy from '../enums/restrict.policy.enum'
import RestrictedField from '../enums/restricted.fields.enum'

/** This object allows nesting products in a numbered pack */
export interface ProductChild {
  /** ID of the parent product */
  productId?: UUID
  /** Id of the grouped product */
  childId: UUID
  /** The number of occurences of this product in the grouping */
  count: number
}

export interface ProductRestriction {
  policy: RestrictedPolicy
  field: RestrictedField
}

export interface ProductAddon {
  addon: Addon
}

export interface Product extends Model {
  displayName: string
  slug: string
  subtitle?: string
  description?: string
  price: number
  category?: string
  type: ProductType
  payment: PaymentProvider
  market: AccountType
  rank: number
  coverId?: UUID
  cover?: Upload
  /** Computed from children */
  features?: Product[]
  /** the list of nested products if this product is a group */
  children?: ProductChild[]
  restrictions?: ProductRestriction[]
  addons?: ProductAddon[]
  live?: boolean
  expectMessage?: boolean
}

export interface ProductSearch {
  name?: string
  payment?: PaymentProvider
  market?: AccountType
  type?: ProductType
}
