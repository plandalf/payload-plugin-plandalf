import Script from 'next/script.js'
import { defaultHost, frames, modes, timerFrames, validHost } from '../shared.js'

export type Settings = {
  host?: string | null
  mode?: keyof typeof modes | null
  sitewide?: boolean | null
}
type Base = { slug: string; settings?: Settings }
type Checkout = Base & { mode?: keyof typeof modes | 'inherit' | null }
export type BuyProps = Checkout & {
  label?: string | null
  frame?: keyof typeof frames | null
  size?: string | null
  timer?: string | null
  className?: string | null
}
export type TimerProps = Base & { frame?: keyof typeof timerFrames | null }

function clean(value: unknown) {
  return typeof value === 'string' ? value.trim() || undefined : undefined
}

function mode({ mode, settings }: Checkout) {
  if (mode === 'live' || mode === 'test') return mode
  return settings?.mode === 'test' ? 'test' : 'live'
}

function SDK({ settings }: { settings?: Settings }) {
  const host = validHost(settings?.host) ? settings.host.toLowerCase() : defaultHost
  return <Script async strategy="afterInteractive" src={`https://${host}/js/plandalf-sdk.js`} />
}

export function PlandalfSitewide({ settings }: { settings: Settings }) {
  return settings.sitewide === true ? <SDK settings={settings} /> : null
}

export function BuyButton(props: BuyProps) {
  const { slug, settings, frame, className = 'btn btn-primary' } = props
  if (!clean(slug)) return null
  return <>
    <button key={JSON.stringify([slug, mode(props), frame, props.size, props.timer])}
      type="button" className={clean(className)}
      data-plandalf-present={clean(slug)} data-plandalf-mode={mode(props)}
      data-plandalf-frame={frame && Object.hasOwn(frames, frame) ? frame : 'modal'}
      data-plandalf-size={clean(props.size)} data-plandalf-apply-promo={clean(props.timer)}>
      {clean(props.label) || 'Buy now'}
    </button>
    <SDK settings={settings} />
  </>
}

export function InlineCheckout(props: Checkout) {
  if (!clean(props.slug)) return null
  return <>
    <div key={JSON.stringify([props.slug, mode(props)])}
      data-plandalf-mount={clean(props.slug)} data-plandalf-mode={mode(props)} />
    <SDK settings={props.settings} />
  </>
}

export function DeadlineTimer({ slug, frame, settings }: TimerProps) {
  if (!clean(slug)) return null
  return <>
    <div key={JSON.stringify([slug, frame])} data-plandalf-promo={clean(slug)}
      data-plandalf-frame={frame && Object.hasOwn(timerFrames, frame) ? frame : 'inline'} />
    <SDK settings={settings} />
  </>
}

type Stored = { blockType?: string }

// Fields come from the site's generated types, whose names differ between sites.
export function PlandalfBlock({ block, settings }: { block: Stored; settings?: Settings }) {
  switch (block.blockType) {
    case 'plandalfBuy': return <BuyButton {...block as BuyProps} settings={settings} />
    case 'plandalfInline': return <InlineCheckout {...block as Checkout} settings={settings} />
    case 'plandalfTimer': return <DeadlineTimer {...block as TimerProps} settings={settings} />
    default: return null
  }
}

/** Lexical block converters. Spread them into the blocks of your JSX converters. */
export function plandalfConverters(settings?: Settings) {
  const convert = ({ node }: { node: { fields: unknown } }) =>
    <PlandalfBlock block={node.fields as Stored} settings={settings} />
  return { plandalfBuy: convert, plandalfInline: convert, plandalfTimer: convert }
}
