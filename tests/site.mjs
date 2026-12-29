import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { createApp, handler } from '../dist/server/entry.mjs'

const serve = createApp(resolve('dist/client'), handler)
const origin = 'https://test.example'
async function get(path, status = 200, options = {}) {
  const response = await serve(new Request(new URL(path, origin), options))
  assert.equal(response.status, status, (options.method ?? 'GET') + ' ' + path + ' returned ' + response.status)
  return response
}
const html = async path => (await get(path)).text()
const post = (path, data, status, headers = {}) => get(path, status, {
  method: 'POST', headers: { origin, ...headers }, body: new URLSearchParams(data),
})

// Follow every local link from the listed pages, including styles and images.
async function links(pages) {
  const visited = new Set()
  for (const path of pages) {
    const page = await html(path)
    assert.match(page, /<h1[> ]/)
    for (const [, ref] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(ref, origin + path)
      if (url.origin !== origin || visited.has(url.href)) continue
      visited.add(url.href)
      const linked = await get(url.pathname)
      if (url.hash) assert.ok((await linked.text()).includes('id="' + url.hash.slice(1) + '"'), ref)
    }
  }
  await get('/does-not-exist/', 404)
  console.log(visited.size + ' distinct local links checked')
}

const ids = ['canal', 'opal', 'slow', 'slate', 'relay', 'iris']
const filters = ['ambient', 'jazz', 'house'].map(name => '/genre/' + name + '/')
const albums = ids.map(id => '/records/' + id + '/')
await links(['/', '/bag/', '/complete/', ...filters, ...albums])
for (const path of filters) {
  const page = await html(path)
  assert.equal(page.match(/<article>/g)?.length, 2)
  assert.equal(page.match(/aria-current="page"/g)?.length, 1)
  assert.doesNotMatch(page, /<script/)
}
for (const id of ids) {
  const detail = await html('/records/' + id + '/')
  assert.ok(detail.includes('name="id" value="' + id + '"'))
}

const path = '/bag/'
let cookie = ''
async function submit(data, destination = path) {
  const response = await post(path, data, 303, { cookie })
  assert.equal(response.headers.get('location'), destination)
  const set = response.headers.get('set-cookie')
  assert.match(set, /HttpOnly; SameSite=Lax; Secure/)
  assert.match(response.headers.get('cache-control'), /no-store/)
  cookie = set.split(';')[0]
  return set
}
async function bag(value = cookie) {
  const response = await get(path, 200, { headers: { cookie: value } })
  assert.match(response.headers.get('cache-control'), /no-store/)
  return response.text()
}

assert.match(await bag(), /bag is empty/)
await post(path, { action: 'finish' }, 422)
await submit({ action: 'add', id: 'canal', cents: '1' })
assert.match(await bag(), /€24.50/)
await submit({ action: 'add', id: 'canal' })
await submit({ action: 'add', id: 'iris' })
assert.match(await bag(), /€77.50/)
await submit({ action: 'change', id: 'canal', count: '9' })
assert.match(await bag(), /€249.00/)
assert.match(await bag(''), /bag is empty/)
assert.match(await bag('sideb=gone:1|iris:0|slate:2.5|canal:19'), /bag is empty/)
for (const input of [
  { action: 'add', id: 'canal' },
  { action: 'add', id: 'missing' },
  { action: 'remove', id: 'relay' },
  { action: 'change', id: 'canal', count: '0' },
  { action: 'change', id: 'canal', count: '2.5' },
  [['action', 'add'], ['id', 'iris'], ['id', 'relay']],
]) await post(path, input, 422, { cookie })
await post(path, { action: 'finish' }, 403, { cookie, origin: 'https://other.example' })
await submit({ action: 'remove', id: 'canal' })
assert.doesNotMatch(await bag(), /Canal No. 5/)
assert.match(await submit({ action: 'finish' }, '/complete/'), /Max-Age=0/)
assert.match(await bag(), /bag is empty/)
console.log('Filters, product pages, quantities, totals, cookie isolation and checkout verified')
