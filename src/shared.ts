export const defaultHost = 'admin.plandalf.dev'

export function validHost(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 253 &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+plandalf\.dev$/i.test(value)
}

export const modes = { live: 'Live', test: 'Test' }
export const frames = { modal: 'Modal', slideout: 'Slide out', bottom: 'Bottom', fullscreen: 'Full screen' }
export const timerFrames = { inline: 'Inline', bar: 'Bar', banner: 'Banner' }
