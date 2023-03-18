import { Model } from './common'

export interface Skill extends Model {
  slug?: string
  displayName: string
}

export interface SkillSearch {
  name?: string
}
