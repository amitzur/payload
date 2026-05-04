import type { CollectionConfig } from 'payload'

export const itemsSlug = 'items'

// Tenant-enabled in config.ts via the multi-tenant plugin. Once enabled, the
// plugin auto-injects a `tenant` field AND wraps any relationship pointing
// here with a tenant filter in `filterOptions` — turning each such
// relationship's validator into a real `payload.find` against this collection.
export const ItemsCollection: CollectionConfig = {
  slug: itemsSlug,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
  ],
}
