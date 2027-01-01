export function parseDateTimeInput(date, time) {
  if (!date || !time) {
    throw new Error('Please enter a birth date and exact time.')
  }

  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute, second = '0'] = time.split(':')

  return {
    year,
    month,
    day,
    hour: Number(hour),
    minute: Number(minute),
    second: Number(second)
  }
}

function getTimeZoneOffsetMinutes(date, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })

  const parts = formatter.formatToParts(date)
  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value])
  )

  const utcTime = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second)
  )

  return (utcTime - date.getTime()) / 60000
}

export function zonedTimeToUtc(components, timeZone) {
  const utcGuess = Date.UTC(
    components.year,
    components.month - 1,
    components.day,
    components.hour,
    components.minute,
    components.second
  )

  let offset = getTimeZoneOffsetMinutes(new Date(utcGuess), timeZone)
  let adjusted = utcGuess - offset * 60 * 1000
  const nextOffset = getTimeZoneOffsetMinutes(new Date(adjusted), timeZone)

  if (nextOffset !== offset) {
    adjusted = utcGuess - nextOffset * 60 * 1000
    offset = nextOffset
  }

  return {
    date: new Date(adjusted),
    offsetMinutes: offset
  }
}
