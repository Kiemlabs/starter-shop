export const money = (cents: number) => '€' + (cents / 100).toFixed(2)

export const records = [
  {
    id: 'canal', album: 'Canal No. 5', artist: 'Els Wick', genre: 'Ambient', cents: 2450,
    notes: 'An early tram rattles past an open window. Els turns field recordings of Ghent into a suite for piano, tape and two very patient clarinets.',
  },
  {
    id: 'opal', album: 'Opal Coast', artist: 'Aïcha & Jo', genre: 'Jazz', cents: 3100,
    notes: 'Ten evenings beside the North Sea, distilled into four long pieces. A muted trumpet picks out the melody over a walking bass line.',
  },
  {
    id: 'slow', album: 'Slow Motion', artist: 'Pinwheel', genre: 'House', cents: 1750,
    notes: 'Dubby house at a leisurely 108 BPM. Flip the record for a stripped-down mix with little more than drums and electric keys.',
  },
  {
    id: 'slate', album: 'Blue Slate', artist: 'M. Demey', genre: 'Ambient', cents: 2400,
    notes: 'Overlapping tape loops recorded in a disused stone quarry. Tiny changes in pitch carry each side through the space of a single chord.',
  },
  {
    id: 'relay', album: 'Last Relay', artist: 'Westdam', genre: 'House', cents: 1900,
    notes: 'A pair of club cuts with clipped hand drums and a rubbery bass line, captured in one take at a basement session in Antwerp.',
  },
  {
    id: 'iris', album: 'Iris in April', artist: 'Kora Trio', genre: 'Jazz', cents: 2850,
    notes: 'Close-miked drums, upright bass and vibraphone in a room barely big enough for three. Listen for the pedal squeak on the final track.',
  },
].map(record => ({
  ...record, price: money(record.cents), url: '/records/' + record.id + '/',
  image: '/' + record.id + '.svg', add: 'Add ' + record.album + ' to bag',
}))

export const genres = [...new Set(records.map(record => record.genre))]
  .map(name => ({ name, slug: name.toLowerCase(), url: '/genre/' + name.toLowerCase() + '/' }))

export function shelf(selected = 'All') {
  const options = [{ name: 'All', url: '/' }, ...genres]
  return {
    filters: options.map(option => ({ ...option, current: selected === option.name ? 'page' : 'false' })),
    selection: selected === 'All' ? records : records.filter(record => record.genre === selected),
  }
}
