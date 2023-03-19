import Operator from '../enums/operator.enum'

export interface Pager {
  size?: number
  page?: number
  orderBy?: string
  order?: 'asc' | 'desc'
}

export interface SearchParams<T> {
  filters?: T
  pager?: Pager
}

export interface QueryTerm {
  field: string
  operator: Operator
  value: string
}

export interface IncludeTerm {
  field: string
  pick?: string[]
}

export interface QueryParams {
  filters?: QueryTerm[]
  includes?: IncludeTerm[]
  pick?: string[]
  pager?: Pager
}

export interface ListResponse<T> {
  items: T[]
  count: number
  pageCount: number
}
