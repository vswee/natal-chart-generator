import { toTitleCase } from './zodiac'
import { buildHoroscopeReading, readingContacts } from './horoscope-reading'

export function createLocalDate(baseDate, offsetDays) {
  const next = new Date(baseDate)
  next.setDate(next.getDate() + offsetDays)
  return next
}

function formatShortDay(date) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric'
    }).format(date)
  } catch (error) {
    return date.toLocaleDateString()
  }
}

function getPlacementSign(chartData, body) {
  const placements = Array.isArray(chartData?.placements) ? chartData.placements : []
  const placement = placements.find((item) => item.body === body)
  return placement?.sign ? toTitleCase(placement.sign) : ''
}

function normaliseGlyphKey(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function buildHoroscopeChips(dayKey, transit, moonSign, retrogrades) {
  const chips = []

  if (transit?.moon) {
    const phaseName = transit.moon.phaseName || 'Moon phase'
    chips.push({
      key: `${dayKey}-moon-sign`,
      type: 'moon',
      iconKind: 'body',
      icon: 'moon',
      label: `Moon in ${moonSign}`
    })
    chips.push({
      key: `${dayKey}-moon-phase`,
      type: 'phase',
      iconKind: 'phase',
      icon: normaliseGlyphKey(phaseName),
      label: phaseName
    })
  } else {
    chips.push({
      key: `${dayKey}-moon-unavailable`,
      type: 'moon',
      iconKind: 'body',
      icon: 'moon',
      label: 'Moon data unavailable'
    })
  }

  retrogrades.forEach((placement) => {
    if (!placement?.body) return
    chips.push({
      key: `${dayKey}-${placement.body}-retrograde`,
      type: 'retrograde',
      iconKind: 'body',
      icon: placement.body,
      stateIconKind: 'body',
      stateIcon: 'retrograde',
      label: `${toTitleCase(placement.body)} retrograde`
    })
  })

  return chips
}

function buildHoroscopeCopy(chartData, transits) {
  return buildHoroscopeReading(chartData, transits)
}

function buildHoroscopeHeadline(dayKey, chartData, transits) {
  const natalSun = getPlacementSign(chartData, 'sun')
  const moonSign = transits?.moon?.sign ? toTitleCase(transits.moon.sign) : ''
  const retrogrades = Array.isArray(transits?.retrogrades) ? transits.retrogrades.length : 0

  const pools = {
    yesterday: ['Close the loop', 'Trim the drag', 'Leave less open'],
    today: ['Move with intent', 'Keep it simple', 'Choose the clean path'],
    tomorrow: ['Make room to shift', 'Trust the turn', 'Let the pace change'],
    future: ['Hold the wider view', 'Make space for growth', 'Follow the next signal']
  }

  const seed = `${dayKey}-${natalSun}-${moonSign}-${retrogrades}`
  const pool = pools[dayKey] || pools.future
  const index = Array.from(seed).reduce((value, char) => value + char.charCodeAt(0), 0) % pool.length
  return pool[index]
}

export function buildHoroscopeCards(chartData, transitsList, baseDate) {
  const labels = [
    { key: 'yesterday', label: 'Yesterday', offset: -1 },
    { key: 'today', label: 'Today', offset: 0 },
    { key: 'tomorrow', label: 'Tomorrow', offset: 1 },
    ...Array.from({ length: 5 }, (_, index) => ({
      key: 'future-' + index,
      label: createLocalDate(baseDate, index + 2).toLocaleDateString('en', { weekday: 'short' }),
      offset: index + 2
    }))
  ]

  return labels.map(({ key, label, offset }) => {
    const transit = transitsList[offset + 1]
    const dayDate = createLocalDate(baseDate, offset)
    const moonSign = transit?.moon?.sign ? toTitleCase(transit.moon.sign) : 'Moon unknown'
    const retrogrades = Array.isArray(transit?.retrogrades) ? transit.retrogrades : []
    const retrogradeLabel = retrogrades.length
      ? `${retrogrades.map((placement) => toTitleCase(placement.body)).join(', ')} retrograde`
      : ''

    return {
      key,
      dayLabel: label,
      dateLabel: formatShortDay(dayDate),
      headline: buildHoroscopeHeadline(key, chartData, transit),
      copy: buildHoroscopeCopy(chartData, transit),
      contacts: readingContacts(chartData, transit),
      moonLabel: transit?.moon
        ? `Moon in ${moonSign} · ${transit.moon.phaseName}`
        : 'Moon data unavailable',
      retrogradeLabel,
      chips: buildHoroscopeChips(key, transit, moonSign, retrogrades),
      generatedAt: transit?.generatedAt || baseDate.toISOString()
    }
  })
}
