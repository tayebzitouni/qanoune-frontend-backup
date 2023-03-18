import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { CoordinateType } from '../enums/coordinate.type.enum'
import { Coordinate } from '../models/coordinate'

export default Factory.Sync.makeFactory<Coordinate>({
  type: CoordinateType.PHONE,
  priority: true,
  content: Factory.each(() => faker.phone.number('### ### ###')),
})
