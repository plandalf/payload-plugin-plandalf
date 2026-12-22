import type { Access, Block, Field, Plugin } from 'payload'
import { defaultHost, frames, modes, timerFrames, validHost } from './shared.js'

function select(name: string, label: string, choices: Record<string, string>, defaultValue: string): Field {
  return {
    type: 'select', name, label, defaultValue, required: true,
    options: Object.entries(choices).map(([value, label]) => ({ value, label })),
  }
}

function mode() {
  return select('mode', 'Mode', { inherit: 'Use site default', ...modes }, 'inherit')
}

function checkout(): Field {
  return { type: 'text', name: 'slug', label: 'Checkout slug', required: true,
    admin: { description: 'Enter the Checkout slug without the site address.' } }
}

// Return fresh fields because Payload sanitizes block definitions in place.
export function plandalfBlocks(): Block[] {
  const admin = { group: 'Plandalf', disableBlockName: true }
  return [
    {
      slug: 'plandalfBuy', admin: { ...admin },
      labels: { singular: 'Buy button', plural: 'Buy buttons' },
      fields: [
        checkout(),
        { type: 'text', name: 'label', label: 'Button text', defaultValue: 'Buy now' },
        mode(), select('frame', 'Checkout frame', frames, 'modal'),
        { type: 'text', name: 'size', label: 'Checkout size', admin: { description: 'Leave blank for the default size.' } },
        { type: 'text', name: 'timer', label: 'Apply Deadline timer slug', admin: { description: 'Deadline timers need your shop’s own Plandalf host.' } },
        { type: 'text', name: 'className', label: 'Button CSS classes', defaultValue: 'btn btn-primary' },
      ],
    },
    {
      slug: 'plandalfInline', admin: { ...admin },
      labels: { singular: 'Inline Checkout', plural: 'Inline Checkouts' },
      fields: [checkout(), mode()],
    },
    {
      slug: 'plandalfTimer', admin: { ...admin },
      labels: { singular: 'Deadline timer', plural: 'Deadline timers' },
      fields: [
        { type: 'text', name: 'slug', label: 'Deadline timer slug', required: true,
          admin: { description: 'Set your shop’s own Plandalf host in Plandalf settings first.' } },
        select('frame', 'Timer frame', timerFrames, 'inline'),
      ],
    },
  ]
}

export const plandalfPlugin = (options: { access?: Access } = {}): Plugin => config => {
  const access: Access = options.access ?? (({ req }) =>
    !!req.user && req.user.collection === (config.admin?.user || 'users'))
  return {
    ...config,
    globals: [...(config.globals || []), {
      slug: 'plandalf', label: 'Plandalf', access: { read: access, update: access },
      fields: [
        { type: 'text', name: 'host', label: 'Plandalf host', defaultValue: defaultHost, required: true,
          validate: (value: unknown) => validHost(value) || 'Enter a Plandalf subdomain such as admin.plandalf.dev without a protocol or path.' },
        select('mode', 'Default mode', modes, 'live'),
        { type: 'checkbox', name: 'sitewide', label: 'Load on every page', defaultValue: false },
      ],
    }],
  }
}
