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
  /**
   * The dinar price, in major units, for professionals who pay through SATIM.
   * Absent when the plan is not sold in dinars.
   */
  priceDzd?: number | null
  /** How long one euro term runs, in days: 30 for Access Plus, 365 elsewhere. */
  termDays?: number | null
  /** How long one dinar term runs. Absent falls back to `termDays`. */
  termDaysDzd?: number | null
  /** Whether the gateway renews the plan on its own, where it can. */
  isRecurring?: boolean
  /**
   * What a year paid at once costs, in euros / in dinars. Absent when the plan has
   * no annual option on that rail: the payment page then offers none.
   */
  annualPrice?: number | null
  annualPriceDzd?: number | null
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
