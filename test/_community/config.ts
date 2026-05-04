import { multiTenantPlugin } from '@payloadcms/plugin-multi-tenant'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { fileURLToPath } from 'node:url'
import path from 'path'

import { buildConfigWithDefaults } from '../buildConfigWithDefaults.js'
import { devUser } from '../credentials.js'
import { HoldersCollection, holdersSlug } from './collections/Holders/index.js'
import { ItemsCollection, itemsSlug } from './collections/Items/index.js'
import { TenantsCollection, tenantsSlug } from './collections/Tenants/index.js'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfigWithDefaults({
  collections: [TenantsCollection, ItemsCollection, HoldersCollection],
  admin: {
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  editor: lexicalEditor({}),
  plugins: [
    multiTenantPlugin({
      tenantsSlug,
      collections: {
        [itemsSlug]: {},
        [holdersSlug]: {},
      },
      tenantsArrayField: { includeDefaultField: true },
      userHasAccessToAllTenants: () => true,
    }),
  ],
  onInit: async (payload) => {
    await payload.create({
      collection: 'users',
      data: {
        email: devUser.email,
        password: devUser.password,
      },
    })
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
