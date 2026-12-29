import type { LoadContext } from 'kiem/types'
import { genres, shelf } from '../../catalog'

export function paths() {
  return genres.map(({ slug }) => ({ slug }))
}

export function load({ params }: LoadContext) {
  const genre = genres.find(item => item.slug === params.slug)
  if (!genre) throw new Error('Unknown genre')
  return { canonical: 'https://sideb.example' + genre.url, ...shelf(genre.name), title: genre.name, summary: genre.name + ' selections on vinyl.' }
}
