import { money, records } from './catalog'

// The session cookie stores only product IDs and counts. Ignore unknown or
// malformed entries. Never trust a client-provided price, total or quantity.
export function readBag(request: Request) {
  const cookie = (request.headers.get('cookie') ?? '').split(';')
    .map(item => item.trim()).find(item => item.startsWith('sideb='))
  const bag = new Map<string, number>()
  for (const pair of (cookie?.slice(6) ?? '').split('|')) {
    const match = /^([a-z]+):([1-9])$/.exec(pair)
    if (match && records.some(record => record.id === match[1]))
      bag.set(match[1], Number(match[2]))
  }
  return bag
}

export function summary(bag: Map<string, number>) {
  const lines = records.filter(record => bag.has(record.id)).map(record => {
    const count = bag.get(record.id)!
    return {
      ...record, count, subtotal: money(count * record.cents),
      updateLabel: 'Copies of ' + record.album, removeLabel: 'Remove ' + record.album,
    }
  })
  const total = money(lines.reduce((sum, line) => sum + line.count * line.cents, 0))
  return { lines, total, empty: !lines.length, filled: !!lines.length }
}

export function redirect(request: Request, bag: Map<string, number>, location: string) {
  const value = [...bag].map(([id, count]) => id + ':' + count).join('|')
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  const expiry = bag.size ? '' : '; Max-Age=0'
  return new Response(null, {
    status: 303,
    headers: {
      Location: location,
      'Set-Cookie': 'sideb=' + value + '; Path=/; HttpOnly; SameSite=Lax' + secure + expiry,
    },
  })
}
