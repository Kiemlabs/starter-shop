import type { LoadContext } from 'kiem/types'
import { records } from '../../catalog'

export function paths() {
  return records.map(({ id }) => ({ id }))
}

export function load({ params }: LoadContext) {
  const record = records.find(item => item.id === params.id)
  if (!record) throw new Error('Unknown album')
  return { canonical: 'https://sideb.example' + record.url, record }
}
