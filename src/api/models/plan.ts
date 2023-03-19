import { Model } from './common'
import AccountType from '../enums/account.type.enum'
import ProductType from '../enums/product.type.enum'

export interface PlanFeature {
  title: string
  children?: { title: string }[]
}

export interface Plan extends Model {
  market: AccountType
  slug: string
  title: string
  rank:number
  subtitle?: string
  price: number
  description: string
  features: PlanFeature[]
  live: boolean
}

export interface PlanSearch {
    name?: string
    market?: AccountType
}