import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createContext, runInContext } from 'node:vm'

const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const html = read('Norwell.html')

test('Both launchers use the same lessons and styles', () => {
  assert.match(read('index.html'), /dist\/index\.html/)
  const bundle = read('dist/index.html')
    .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('dist/style.css') + '</style>')
    .replace(/<script src="([\w.-]+)"><\/script>/g, (_, file) => '<script>' + read('dist/' + file) + '</script>')
  assert.ok(bundle === html, 'Norwell.html differs from dist')
})

// Exercise the router without opening the user's browser storage.
function app() {
  const nodes = new Map()
  const storage = new Map()
  function element(id) {
    if (!nodes.has(id)) nodes.set(id, {
      value: '3', dataset: {}, querySelector: element, querySelectorAll: () => [],
      addEventListener() {}, setAttribute() {}, classList: { toggle() {} }
    })
    return nodes.get(id)
  }
  const context = createContext({
    document: { querySelector: element, querySelectorAll: () => [], getElementById: id => element('#' + id) },
    location: { hash: '' }, window: { addEventListener() {} },
    localStorage: { getItem: key => storage.get(key) ?? null }
  })
  const run = code => runInContext(code, context, { timeout: 2000 })
  for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) run(match[1])
  return { run, storage, page: element('#page'), location: context.location }
}

test('Read legacy notes and prefer newer local notes', () => {
  const { run, storage } = app()
  storage.set('ruang-kuliah-topik-v1', '[{"title":"old"}]')
  assert.equal(run('records()[0].title'), 'old')
  storage.set('norwell-topik-v1', '[{"title":"new"}]')
  assert.equal(run('records()[0].title'), 'new')
})

test('Home and both NP-Completeness sessions', () => {
  const { run, page, location } = app()
  assert.match(page.innerHTML, /#ADA\/np-completeness\/Basics/)
  const tabs = run('Object.keys(npTabs)')
  assert.ok(tabs.includes('Classic') && tabs.includes('Recognition') && tabs.length >= 9)
  for (const tab of tabs) {
    location.hash = '#ADA/np-completeness/' + tab
    page.innerHTML = ''
    run('navigate()')
    assert.ok(page.innerHTML.includes('<h1>NP-Completeness</h1>'), tab)
    assert.ok(page.innerHTML.includes('class="btn sel" href="' + location.hash + '"'), tab)
  }
})
