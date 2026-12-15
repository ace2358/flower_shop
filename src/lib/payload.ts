import { getPayload, type Payload } from 'payload'

import configPromise from '@payload-config'

/**
 * The one way app code gets a Payload Local API client. Payload caches the instance
 * internally, so this is cheap to call per request. Services call this; pages and
 * components never do.
 */
export const getPayloadClient = (): Promise<Payload> => getPayload({ config: configPromise })
