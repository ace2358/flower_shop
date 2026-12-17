import { toSeoFieldsView } from '@/features/seo/seo.mapper'
import type { DeliveryArea } from '@/payload-types'

import type { DeliveryAreaView } from './delivery-area.types'

export const toDeliveryAreaView = (doc: DeliveryArea): DeliveryAreaView => ({
  id: doc.id,
  district: doc.district,
  slug: doc.slug,
  fee: doc.fee,
  sameDayCutoff: doc.sameDayCutoff,
  intro: doc.intro ?? null,
  isActive: doc.isActive !== false,
  seo: toSeoFieldsView(doc.meta),
})
