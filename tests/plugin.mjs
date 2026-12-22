import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { plandalfBlocks, plandalfPlugin } from '../dist/index.js'
import { BuyButton, InlineCheckout, DeadlineTimer, PlandalfBlock, PlandalfSitewide, plandalfConverters } from '../dist/exports/rsc.js'

const global = plandalfPlugin()({}).globals[0]
test('settings are restricted to admin identities and can use a custom check', () => {
  for (const check of [global.access.read, global.access.update]) {
    for (const collection of [null, 'members', 'users']) {
      assert.equal(check({req:{user:collection && {collection}}}), collection === 'users')
    }
  }
  const deny = () => false
  assert.equal(plandalfPlugin({access:deny})({}).globals[0].access.update, deny)
  assert.deepEqual(global.fields.map(f => f.defaultValue), ['admin.plandalf.dev','live',false])
})

test('host allowlist applies to saved settings and rendering', () => {
  const validate = global.fields[0].validate
  for (const host of ['admin.plandalf.dev','a.shop.plandalf.dev']) {
    assert.equal(validate(host), true)
    const sdk = PlandalfSitewide({settings:{host,sitewide:true}})
    assert.deepEqual(sdk.type(sdk.props).props, {async:true,strategy:'afterInteractive',src:'https://'+host+'/js/plandalf-sdk.js'})
  }
  for (const host of [null,'plandalf.dev','-a.plandalf.dev','a..plandalf.dev','shop.plandalf.dev.evil','https://shop.plandalf.dev','x.plandalf.dev/path','x@shop.plandalf.dev']) {
    assert.notEqual(validate(host), true)
    const sdk = PlandalfSitewide({settings:{host,sitewide:true}})
    assert.equal(sdk.type(sdk.props).props.src,'https://admin.plandalf.dev/js/plandalf-sdk.js')
  }
  assert.equal(PlandalfSitewide({settings:{}}), null)
})

test('picker order, grouping and menu labels', () => {
  const blocks = plandalfBlocks()
  assert.deepEqual(blocks.map(b=>b.fields[0].label), ['Checkout slug','Checkout slug','Deadline timer slug'])
  assert.equal(blocks[0].fields[1].name,'label')
  for (const b of blocks) {
    assert.equal(b.admin.group,'Plandalf')
    assert.ok(b.labels.singular.length <= 16) // Payload cuts off longer names in the picker.
  }
  for (const field of [...blocks,global].flatMap(b=>b.fields)) {
    for (const option of field.options ?? []) assert.match(option.label,/^[A-Z]/)
  }
})

test('safe output, inherited mode and frame fallbacks', () => {
  for (const component of [BuyButton, InlineCheckout, DeadlineTimer]) assert.equal(component({slug:' '}),null)
  const props = {slug:'a" b',mode:'inherit',settings:{mode:'test'},frame:'constructor'}
  const button = renderToStaticMarkup(BuyButton({...props,className:'',label:'<x>',timer:'a&b'}))
  assert.equal(button,'<button type="button" data-plandalf-present="a&quot; b" data-plandalf-mode="test" data-plandalf-frame="modal" data-plandalf-apply-promo="a&amp;b">&lt;x&gt;</button>')
  assert.match(renderToStaticMarkup(InlineCheckout({...props,mode:'live'})),/data-plandalf-mode="live"/)
  assert.match(renderToStaticMarkup(DeadlineTimer(props)),/data-plandalf-frame="inline"/)
})

test('one renderer covers layout and rich text blocks and ignores others', () => {
  const settings = {mode:'test'}
  const cases = {plandalfBuy:/data-plandalf-present="a" data-plandalf-mode="test"/,plandalfInline:/data-plandalf-mount="a" data-plandalf-mode="test"/,plandalfTimer:/data-plandalf-promo="a"/}
  assert.deepEqual(Object.keys(plandalfConverters()),plandalfBlocks().map(b=>b.slug))
  for (const [blockType, expected] of Object.entries(cases)) {
    const block = {blockType,slug:'a',mode:'inherit'}
    assert.match(renderToStaticMarkup(PlandalfBlock({block,settings})),expected)
    assert.match(renderToStaticMarkup(plandalfConverters(settings)[blockType]({node:{fields:block}})),expected)
  }
  assert.equal(PlandalfBlock({block:{blockType:'cta',slug:'a'}}),null)
})
