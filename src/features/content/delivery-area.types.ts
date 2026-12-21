import type { SeoFieldsView } from '@/features/seo/seo.mapper'
import type { DeliveryArea } from '@/payload-types'

export type DeliveryAreaView = {
  id: number
  district: string
  slug: string
  /** Integer VND */
  fee: number
  /** "HH:mm" in shop time */
  sameDayCutoff: string
  intro: DeliveryArea['intro'] | null
  isActive: boolean
  seo: SeoFieldsView
}
