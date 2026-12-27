import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/canva.json' with {type:'json'}

const read = path => readFileSync(new URL('../component/' + path, import.meta.url), 'utf8')
const page = id => JSON.parse(read([...manifest.views,...manifest.widgets].find(x=>x.id===id).entry))
const operation = id => connector.operations.find(op=>op.id===id)
const action = (view,id) => page(view).actions.find(a=>a.id===id)

test('Only user actions can issue Canva requests. Widget reads the host session status.', () => {
  assert.equal(manifest.id,'canva')
  assert.equal(manifest.minAidesVersion,'0.8.6')
  assert.deepEqual(connector.connections,[{id:'canva',origin:'https://api.canva.com'}])
  assert.deepEqual(connector.resources,[{id:'service',type:'directory'}])
  for (const id of ['designs','brief','export','recent']) {
    const ui=page(id)
    assert.equal(ui.presentationVersion,4)
    assert.equal(ui.refresh,undefined)
    assert.deepEqual(ui.dataSources.map(s=>s.operation),id==='recent'?['status']:id==='export'?['list']:[])
    assert.ok(ui.actions.every(a=>a.operation===a.id))
    assert.doesNotMatch(JSON.stringify(ui),/\$result\.link|https?:|reference|download_url|transaction_id|asset_id/)
  }
  assert.equal(page('recent').target,'designs')
  assert.deepEqual(page('recent').actions,[])
  assert.deepEqual(operation('status').availability,['widget'])
})

test('Closed host routes reject scripts, raw endpoints, arbitrary files and model callers', () => {
  const expected={search:'read',inspect:'read',generate:'create',create:'create',copy:'create',
    start:'update',stage:'update',commit:'update',cancel:'update',formats:'read',export:'create',status:'read'}
  assert.equal(connector.operations.length,13)
  for(const op of connector.operations){
    const local=op.id==='list'
    assert.equal(op.execution.adapter,'host')
    assert.equal(op.execution.capability,local?'file':'service')
    assert.equal(op.execution.action,local?'list':expected[op.id])
    assert.deepEqual(op.execution.profile,local?undefined:{id:'canva'})
    assert.equal(op.connection,local?undefined:'canva')
    assert.deepEqual(op.effects,local?['read']:[expected[op.id],'outbound'])
    assert.deepEqual(op.availability,op.id==='status'?['widget']:['view'])
    for(const shape of [op.input,op.output])assert.equal(shape.additionalProperties,false)
    assert.doesNotMatch(JSON.stringify(op.input),/"(token|path|url|headers|secret|key|method|tool|transaction_id)"/)
  }
})

test('Approval uses the selected candidate, exact observed version and reviewed page diff', () => {
  assert.deepEqual(action('brief','create').input,{job:'$state.job',candidate:'$state.candidate'})
  assert.deepEqual(action('designs','copy').input,{id:'$result.id',version:'$result.version'})
  const commit=action('designs','commit')
  for(const key of ['before','after','id','page','review'])assert.equal(commit.input[key],'$result.'+key)
  assert.equal(action('designs','start').input.version,'$result.version')
  assert.deepEqual(operation('export').input.properties.format.enum,['png','pdf'])
  assert.equal(action('export','export').input.directory,'$data.list.directory')
  assert.equal(action('export','export').input.version,'$result.version')
  assert.doesNotMatch(JSON.stringify(operation('export').output),/url|link|token|ticket/i)
})

test('Brief Skill works without service access and preserves a separate WordPress decision', () => {
  const skill=manifest.skills[0]
  assert.equal(skill.requires,undefined)
  const text=read(skill.entry)
  for(const phrase of ['generation credits','Never retrieve Canva content','WordPress','Public publishing','用这段介绍做两页活动海报'])assert.ok(text.includes(phrase))
})

test('All visible page strings have English and Simplified Chinese entries', () => {
  const en=JSON.parse(read('locales/en.json')), zh=JSON.parse(read('locales/zh-Hans.json'))
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for(const {entry} of [...manifest.views,...manifest.widgets]){
    for(const [,key] of read(entry).matchAll(/@l10n:([.a-zA-Z]+)/g)){
      assert.ok(zh[key] && en[key],key)
    }
  }
  assert.match(en['help.credits'],/credits/)
  assert.match(zh['help.credits'],/额度/)
  assert.match(zh['connector.canva.resourceHint'],/root\/none/)
})

test('Export explains the separate storage grant without adding it to preview', () => {
  const en=JSON.parse(read('locales/en.json')), zh=JSON.parse(read('locales/zh-Hans.json'))
  assert.ok(page('export').layout.some(node=>node.text==='@l10n:help.save'))
  assert.match(en['help.save'],/Show in Aides.*Keep a copy in this workspace/)
  assert.match(zh['help.save'],/在 Aides 中展示.*在此工作区长期保存副本/)
  assert.match(operation('export').description,/display and storage/)
  assert.equal(action('export','formats').input.directory,undefined)
  assert.equal(operation('formats').execution.action,'read')
})

test('With no Canva binding, only the briefing Skill has its dependencies satisfied', () => {
  const standalone = [...manifest.skills, ...manifest.views, ...manifest.widgets]
    .filter(entry => !(entry.requires?.length))
  assert.deepEqual(standalone.map(entry => entry.entry), ['skills/brief/SKILL.md'])
  assert.deepEqual(standalone[0].optionalRequires ?? [], [])
  for (const entry of [...manifest.views, ...manifest.widgets]) {
    assert.deepEqual(entry.requires, ['connector:canva'])
  }
  const brief = read(standalone[0].entry)
  assert.match(brief, /No Canva sign-in is needed/)
  assert.match(brief, /nothing was sent to Canva and no design was created/)
  assert.match(brief, /Without approved Canva MCP access, stop after the brief and checklist/)
  assert.match(brief, /Do not request sign-in or direct the user to a disabled page/)
})

test('Both languages distinguish the Chat brief from restricted design tools', () => {
  for (const [language, unavailable] of [['en', /unavailable/], ['zh-Hans', /尚未开放/]]) {
    const messages = JSON.parse(read('locales/' + language + '.json'))
    if (language === 'en') {
      assert.equal(messages['component.name'], manifest.name)
      assert.equal(messages['component.description'], manifest.description)
    }
    assert.match(messages['component.description'], unavailable)
    assert.ok(messages['help.access'].includes(messages['skill.brief.name']))
    for (const view of manifest.views) {
      const layout = page(view.id).layout
      assert.equal(layout[0].type, 'binding')
      assert.equal(layout[1].text, '@l10n:help.access')
    }
  }
})

test('Latest design task previews one unsaved edit and its session expiry in both languages', () => {
  const {size, widgetPresentation, layout} = page('recent')
  assert.equal(size, 'medium')
  assert.equal(widgetPresentation.version, 1)
  assert.deepEqual(widgetPresentation.variants, {
    small: {maxRows: 1}, medium: {maxRows: 3}, large: {maxRows: 6}
  })
  assert.deepEqual(layout[0].fields, ['status', 'expires'])
  const {rows} = widgetPresentation.sample
  assert.equal(rows.length, 2)
  for (const key of rows.flatMap(row => [row.title, row.value])) {
    assert.match(key, /^@l10n:widget\.recent\.sample\.(status|expires)\.(title|value)$/)
  }
  for (const [language, status] of [['en', 'Unsaved draft'], ['zh-Hans', '草稿未保存']]) {
    const messages = JSON.parse(read('locales/' + language + '.json'))
    assert.deepEqual(rows.map(row => messages[row.value.slice('@l10n:'.length)]), [status, '10:24'])
  }
})
