import { calculateCurrentTransits, calculateNatalChart } from './astrology'
import { buildCrossAspects } from '../utils/aspects'
import { toTitleCase } from '../utils/zodiac'

export const dayKey = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-')

export function describe(a) {
  if (!a) return 'No major contact'
  return [toTitleCase(a.bodyA), a.type, 'natal', toTitleCase(a.bodyB)].join(' ')
}

export function contacts(chart, sky) {
  return buildCrossAspects(sky.placements, chart.placements).sort((a, b) => a.orb - b.orb)
}

const difference = (a, b) => ((a - b + 540) % 360) - 180
const longitude = (sky, body) => sky.placements.find((p) => p.body === body).longitude
const day = 86400000

// Find a zero of a continuous signed distance, to within one second.
async function crossing(start, end, distance) {
  let left = await distance(start)
  const right = await distance(end)
  if (left * right > 0 || Math.abs(left - right) > 180) return null
  while (end - start > 1000) {
    const middle = Math.floor((start + end) / 2)
    const value = await distance(middle)
    if (left * value <= 0) end = middle
    else {
      start = middle
      left = value
    }
  }
  return new Date(end)
}

export async function monthSky(chart, date) {
  const year = date.getFullYear(),
    month = date.getMonth()
  const days = new Date(year, month + 1, 0).getDate()
  const result = []
  for (let i = 1; i <= days; i++) {
    const noon = new Date(year, month, i, 12)
    const sky = await calculateCurrentTransits(chart, noon)
    const nearest = contacts(chart, sky)[0]
    result.push({ noon, sky, nearest, key: dayKey(noon), events: [] })
  }
  // Bracket crossings between consecutive local midnights, including DST changes.
  let prior = await calculateCurrentTransits(chart, new Date(year, month, 1))
  for (const row of result) {
    const i = row.noon.getDate()
    const end = new Date(year, month, i + 1)
    const next = await calculateCurrentTransits(chart, end)
    const start = new Date(year, month, i).getTime()
    // Sampling each half-day also catches fast lunar contacts outside the noon orb.
    for (const [from, to, first, last] of [
      [start, +row.noon, prior, row.sky],
      [+row.noon, +end, row.sky, next],
    ]) {
      const candidates = new Map()
      for (const sky of [first, last]) {
        for (const a of contacts(chart, sky)) candidates.set(describe(a), a)
      }
      for (const [label, a] of candidates) {
        const target = longitude(chart, a.bodyB)
        const side = Math.sign(difference(longitude(first, a.bodyA), target)) || 1
        const delta = (sky) => difference(longitude(sky, a.bodyA), target + side * a.angle)
        if (delta(first) * delta(last) > 0 || delta(last) === 0 || Math.abs(delta(first) - delta(last)) > 180)
          continue
        const at = await crossing(from, to, async (ms) =>
          delta(await calculateCurrentTransits(chart, new Date(ms)))
        )
        if (at) row.events.push({ at, label, body: a.bodyA })
      }
    }
    if (i % 5 === 0) await new Promise((resolve) => setTimeout(resolve, 0))
    row.events.sort((a, b) => a.at - b.at)
    prior = next
  }
  return result
}

export async function solarReturn(chart, year) {
  const { date, lat, lon, houseSystem, timeAccuracy } = chart.meta
  const center = Date.parse(year + date.slice(4) + 'T12:00:00Z')
  const at = await crossing(center - 5 * day, center + 5 * day, async (ms) => {
    const sky = await calculateCurrentTransits(chart, new Date(ms))
    return difference(longitude(sky, 'sun'), longitude(chart, 'sun'))
  })
  if (!at) throw Error('Return outside the date range.')
  const iso = at.toISOString()
  const annual = await calculateNatalChart({
    date: iso.slice(0, 10),
    time: iso.slice(11, 19),
    lat,
    lon,
    houseSystem,
    timeZoneOverride: 'UTC',
    timeAccuracy,
  })
  return { at, annual }
}

export function remind({ at, label }) {
  const stamp = (date) => date.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Flat18//Natal Chart//EN',
    'BEGIN:VEVENT',
    'UID:' + stamp(at) + '-' + label.replaceAll(' ', '-') + '@flat18.app',
    'DTSTAMP:' + stamp(new Date()),
    'DTSTART:' + stamp(at),
    'DURATION:PT15M',
    'SUMMARY:' + label,
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:' + label,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }))
  link.download = 'transit.ics'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
