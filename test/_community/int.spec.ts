/**
 * Reproducer for a race in the multi-tenant plugin's auto-injected
 * relationship `filterOptions` validator.
 *
 * Hypothesis:
 *   The multi-tenant plugin auto-injects `filterOptions` on every
 *   relationship pointing at a tenant-enabled collection. Payload's
 *   relationship validator then runs `validateFilterOptions`, which calls
 *   `payload.find` to check the chosen id is in the allowed set.
 *
 *   Payload validates array rows in parallel (`Promise.all`). With N rows
 *   each holding a tenant-scoped relationship, N concurrent `payload.find`
 *   calls run on the same MongoDB session inside the create's transaction.
 *   MongoDB rejects all but one with "transaction number does not match
 *   any in-progress transactions". `validateFilterOptions` swallows the
 *   error and returns an empty allow-list, so the field is reported as
 *   "invalid" even though the id is perfectly valid.
 *
 * Run:
 *   pnpm docker:start
 *   pnpm test:int _community
 */
import type { Payload } from 'payload'

import path from 'path'
import { fileURLToPath } from 'url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { initPayloadInt } from '../__helpers/shared/initPayloadInt.js'
import { holdersSlug } from './collections/Holders/index.js'
import { itemsSlug } from './collections/Items/index.js'
import { tenantsSlug } from './collections/Tenants/index.js'

let payload: Payload

const ROWS = 8
const TRIALS = 5

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

describe('plugin-multi-tenant: parallel relationship validation race', () => {
  beforeAll(async () => {
    const initialized = await initPayloadInt(dirname)
    ;({ payload } = initialized)
  })

  afterAll(async () => {
    await payload.destroy()
  })

  it('creates a holder with multiple rows referencing tenant-scoped items', async () => {
    const tenant = (await payload.create({
      collection: tenantsSlug as never,
      data: { name: 'Acme' } as never,
      overrideAccess: true,
    })) as { id: number | string }

    const items = (await Promise.all(
      Array.from({ length: ROWS }, (_, i) =>
        payload.create({
          collection: itemsSlug as never,
          data: { name: `item-${i}`, tenant: tenant.id } as never,
          overrideAccess: true,
        }),
      ),
    )) as Array<{ id: number | string }>

    const failures: Array<{ errors: Array<{ message: string; path: string }>; trial: number }> = []

    for (let trial = 1; trial <= TRIALS; trial++) {
      const rows = items.map((it) => ({ item: it.id }))
      try {
        await payload.create({
          collection: holdersSlug as never,
          data: { rows, tenant: tenant.id } as never,
          overrideAccess: true,
        })
      } catch (err) {
        if (
          typeof err === 'object' &&
          err !== null &&
          (err as { name?: string }).name === 'ValidationError'
        ) {
          const innerErrors =
            (err as { data?: { errors?: Array<{ message: string; path: string }> } }).data
              ?.errors ?? []
          failures.push({ trial, errors: innerErrors })
        } else {
          throw err
        }
      }
    }

    expect(failures).toEqual([])
  })
})
