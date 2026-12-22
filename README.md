# Plandalf for Payload

Add a Buy button, an inline Checkout or a Deadline timer to a Payload page. Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

## Install

Use Payload 3.97+, Next.js 16.4.5+ with the App Router and React 19. Use matching versions of Payload and its official packages. Download `payload-plugin-plandalf-1.0.0.tgz` from the [latest release](https://github.com/plandalf/payload-plugin-plandalf/releases/latest) into your app's folder and run this there. The setup guide with screenshots is at [plandalf.com/docs/websites/payload](https://plandalf.com/docs/websites/payload).

```sh
npm install ./payload-plugin-plandalf-1.0.0.tgz
```

Add the plugin to your Payload config. Use either or both of these field placements. Keep existing plugins, fields and editor features.

```ts
import { plandalfPlugin, plandalfBlocks } from 'payload-plugin-plandalf'
import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'

// Inside buildConfig
plugins: [plandalfPlugin()],
editor: lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures, BlocksFeature({ blocks: plandalfBlocks() }),
  ],
}),

// Inside your Pages collection's fields array
{ name: 'layout', type: 'blocks', blocks: plandalfBlocks() },
```

If you already use BlocksFeature, append the blocks to its array. Run `npx payload generate:importmap` and `npx payload generate:types`. Follow your site's [database migration process](https://payloadcms.com/docs/database/migrations).

## Render on the server

In your public layout, read the settings and add `PlandalfSitewide`, which makes the Load on every page switch work.

```tsx
import config from '@payload-config'
import { getPayload } from 'payload'
import { PlandalfSitewide } from 'payload-plugin-plandalf/rsc'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'plandalf' })
  return (
    <html lang="en">
      <body>
        {children}
        <PlandalfSitewide settings={settings} />
      </body>
    </html>
  )
}
```

In your page component, read the settings the same way and render the blocks.

```tsx
import { RichText } from '@payloadcms/richtext-lexical/react'
import { PlandalfBlock, plandalfConverters } from 'payload-plugin-plandalf/rsc'

// Blocks from the layout field
{page.layout?.map((block) => (
  <PlandalfBlock key={block.id} block={block} settings={settings} />
))}

// Blocks inside rich text
{page.body && (
  <RichText
    data={page.body}
    converters={({ defaultConverters }) => ({
      ...defaultConverters,
      blocks: { ...defaultConverters.blocks, ...plandalfConverters(settings) },
    })}
  />
)}
```

`PlandalfBlock` renders nothing for other blocks, so you can add it beside your own. `BuyButton`, `InlineCheckout` and `DeadlineTimer` are exported too if you want to place one directly.

## Edit and verify

Open Plandalf in the admin. The default host is `admin.plandalf.dev`. Deadline timers need your shop's own Plandalf host. Enter just the hostname. The default mode is Live. Choose Test before trying a Checkout. Load on every page starts off.

By default, members of your configured admin collection can read and update settings. For a mixed-role collection, pass your own Payload access function as `plandalfPlugin({ access: isAdmin })` to restrict both operations.

Choose a block under Plandalf, enter its slug and save. For buttons, choose text and your theme's CSS classes. Publish, then check the page signed out. Rebuild or revalidate cached routes after changing content or settings.

## What loads

The visitor's browser loads an async script from `https://<host>/js/plandalf-sdk.js` on pages with a rendered block, or on every public page if enabled. Next.js can preload the script and reuses it across client navigation. The SDK detects newly inserted elements. It runs in your page and can contact Plandalf for Checkouts and timers. The plugin needs no API key and makes no server requests to Plandalf. For a restricted site, review the [content security policy list](https://plandalf.com/docs/help/troubleshooting#csp).

## Test before you sell

Test needs your site's address in Plandalf under **Settings → Advanced → Test domains**, and a Stripe test account. Without both, buyers get a live checkout even when the mode is Test. Look for the yellow **Test mode** strip before you pay with a test card. See [Test mode](https://plandalf.com/docs/get-started/test-mode).

## Remove

Back up content. Replace the blocks in layouts and rich text before removing their definitions. Lexical can display “unknown node” for a stored block without its converter. Remove the renderers, imports, plugin and block registrations, then run `npm uninstall payload-plugin-plandalf`. Regenerate the import map and types, review database migrations and rebuild.

MIT. See LICENSE.
