import type { CollectionConfig } from 'payload'

import { itemsSlug } from '../Items/index.js'

export const holdersSlug = 'holders'

// Holds an array of references to items. Because items is tenant-enabled, the
// plugin auto-injects `filterOptions` on `rows[].item` — and that's the field
// validator the parallel array-row validation will fan out over.
export const HoldersCollection: CollectionConfig = {
  slug: holdersSlug,
  fields: [
    {
      name: 'rows',
      type: 'array',
      fields: [
        {
          name: 'item',
          type: 'relationship',
          relationTo: itemsSlug,
        },
      ],
    },
  ],
}
