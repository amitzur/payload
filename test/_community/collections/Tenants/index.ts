import type { CollectionConfig } from 'payload'

export const tenantsSlug = 'tenants'

export const TenantsCollection: CollectionConfig = {
  slug: tenantsSlug,
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
  ],
}
