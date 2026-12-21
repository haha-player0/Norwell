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

test('Approximation lessons and interactive Subset Sum', () => {
  const {run, page, location} = app()
  assert.match(page.innerHTML, /#ADA\/approximation\/Intro/)
  location.hash = '#ADA'
  run('navigate()')
  assert.match(page.innerHTML, /Approximation Algorithms/)
  for (const key of run('Object.keys(approxTabs)')) {
    location.hash = '#ADA/approximation/'+key
    run('navigate()')
    assert.ok(page.innerHTML.includes('class="btn sel" href="'+location.hash+'"'))
  }
  location.hash = '#ADA/approximation/Subset'
  run('navigate()')
  const click = id => run('document.getElementById("sum'+id+'").onclick()')
  const view = () => run('document.getElementById("sumView").innerHTML')
  for (let i=0;i<3;i++) click('Next')
  assert.match(view(), /98.37%/)
  assert.match(view(), /404 &gt; 308/)
  click('Prev')
  assert.match(view(), /206 ≤ 201/)
  run('document.getElementById("sumE").value="0"; document.getElementById("sumE").oninput()')
  assert.match(view(), /100.00%/)
  click('Small')
  click('Next')
  click('Next')
  assert.match(view(), /STEP 3 \/ 3/)
  click('Large')
  assert.match(view(), /STEP 1 \/ 4/)
  assert.equal(run('JSON.stringify(sumSteps([104,102,201,101],308,0.4).map(s=>s.kept))'),
    '[[0,104],[0,102,206],[0,102,201,303],[0,101,201,302]]')
})

test('Start at foundations and step through both graph examples', () => {
  const {run,page,location}=app()
  location.hash='#ADA/approximation'
  run('navigate()')
  assert.match(page.innerHTML,/Apa itu approximation/)
  assert.equal(run('Object.keys(approxTabs).length'),10)
  const click = id => run('document.getElementById("al'+id+'").onclick()')
  const view = () => run('document.getElementById("alFrame").innerHTML')
  for(const [tab,expected] of [
    ['Graph',['8 / 8','4 / 8','1 / 8','0 / 8','{b, d, e}']],
    ['Tour',['Complete graph','3 + 3 = 8','3 + 3 = 16','Hemat 3','OPT = 13']]
  ]) {
    location.hash='#ADA/approximation/'+tab
    run('navigate()')
    for (const item of expected) {
      assert.ok(view().includes(item),item)
      click('Next')
    }
    click('Back')
    assert.ok(view().includes(expected[3]))
    click('Reset')
    assert.ok(view().includes(expected[0]))
  }
})
