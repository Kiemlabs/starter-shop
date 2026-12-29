import type { RequestContext } from 'kiem/types'
import { readBag, redirect, summary } from '../bag'
import { records } from '../catalog'

export const render = 'request'

export function load({ request }: RequestContext) {
  return summary(readBag(request))
}

export async function POST({ request }: RequestContext) {
  const bag = readBag(request)
  const data = await request.formData().catch(() => null)
  function field(key: string) {
    const values = data?.getAll(key)
    return values?.length === 1 && typeof values[0] === 'string' ? values[0] : ''
  }
  const action = field('action')
  const id = field('id')
  const count = field('count')
  const invalid = () => new Response(`<!doctype html>
    <html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Check your bag · Side B</title><link rel="stylesheet" href="/style.css">
    <main class="frame notice"><h1>Check your bag.</h1>
    <p>Choose an available record and one to nine copies. Enable cookies to keep your selection.</p>
    <a href="/bag/" class="button">View bag</a></main></html>`,
    { status: 422, headers: { 'Content-Type': 'text/html; charset=utf-8' } })

  if (action === 'finish' && bag.size) return redirect(request, new Map(), '/complete/')
  if (!records.some(record => record.id === id)) return invalid()
  if (action === 'add' && (bag.get(id) ?? 0) < 9) {
    bag.set(id, (bag.get(id) ?? 0) + 1)
  } else if (action === 'change' && bag.has(id) && /^[1-9]$/.test(count)) {
    bag.set(id, Number(count))
  } else if (action === 'remove' && bag.has(id)) {
    bag.delete(id)
  } else {
    return invalid()
  }
  return redirect(request, bag, '/bag/')
}
