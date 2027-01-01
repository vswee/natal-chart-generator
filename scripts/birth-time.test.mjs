import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseDateTimeInput, zonedTimeToUtc } from '../src/utils/birth-time.js'
for (const [date, time, zone, expected] of [
  ['1990-01-05', '15:30', 'America/Port_of_Spain', '1990-01-05T19:30:00.000Z'],
  ['2024-03-31', '00:30', 'Europe/Dublin', '2024-03-31T00:30:00.000Z'],
  ['2024-03-31', '03:30', 'Europe/Dublin', '2024-03-31T02:30:00.000Z'],
  ['2024-10-27', '03:30', 'Europe/Dublin', '2024-10-27T03:30:00.000Z'],
  ['1985-01-01', '00:05', 'Asia/Kathmandu', '1984-12-31T18:35:00.000Z'],
  ['2000-01-01', '00:05', 'Asia/Kathmandu', '1999-12-31T18:20:00.000Z'],
]) {
  test([date, time, zone].join(' '), () => {
    assert.equal(zonedTimeToUtc(parseDateTimeInput(date, time), zone).date.toISOString(), expected)
  })
}
