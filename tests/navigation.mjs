import { Window } from 'happy-dom'
import { createElement as h, act } from 'react'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BuyButton, InlineCheckout, DeadlineTimer, PlandalfSitewide } from '../dist/exports/rsc.js'

test('one async Next script across client mounts and sitewide loading', async () => {
  globalThis.window = new Window({settings:{disableJavaScriptFileLoading:true,disableJavaScriptEvaluation:true}})
  globalThis.document = window.document
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const { createRoot } = await import('react-dom/client')
  const root = createRoot(document.body.appendChild(document.createElement('main')))
  const render = tree => act(async () => root.render(tree))
  const props = {slug:'course'}
  const page = h('section',null,h(BuyButton,props),h(InlineCheckout,props),h(DeadlineTimer,props))
  await render(null)
  assert.equal(document.scripts.length,0)
  await render(page)
  assert.equal(document.scripts.length,1)
  const script = document.scripts[0]
  assert.equal(script.src,'https://admin.plandalf.dev/js/plandalf-sdk.js')
  assert.equal(script.async,true)
  script.dispatchEvent(new window.Event('load'))
  await render(null)
  await render(h(PlandalfSitewide,{settings:{sitewide:true}}))
  await render(page)
  assert.equal(document.scripts.length,1)
  assert.equal(document.scripts[0],script)
  await act(async () => root.unmount())
  await window.happyDOM.close()
})
