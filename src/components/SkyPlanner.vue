<template>
  <section class="panel planner">
    <div class="panel-inner">
      <p class="simple-kicker">Forecast &amp; journal</p>
      <div class="spread">
        <button aria-label="Previous month" @click="move(-1)">←</button>
        <h2 class="section-title">{{ date.toLocaleString('en', { month: 'long', year: 'numeric' }) }}</h2>
        <button aria-label="Next month" @click="move(1)">→</button>
      </div>
      <p class="section-copy">
        Local time · {{ zone }}. Dots mark peaks for planets other than the Moon. Choose a date for all
        contacts. Underlined dates have journal entries.
      </p>
      <p v-if="error" role="alert">{{ error }}</p>
      <div v-if="rows.length" class="calendar">
        <span v-for="d in ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']" :key="d">{{ d }}</span>
        <button
          v-for="(row, i) in rows"
          :key="row.key"
          :aria-label="row.key"
          :style="{ gridColumnStart: i === 0 ? ((row.noon.getDay() + 6) % 7) + 1 : undefined }"
          :aria-pressed="row.key === key"
          :class="{ marked: notes[row.key], peak: row.events.some((e) => e.body !== 'moon') }"
          @click="choose(row.noon)"
        >
          {{ i + 1 }}
        </button>
      </div>
      <p v-else-if="!error">Calculating your month…</p>
      <details v-if="highlights.length">
        <summary>Monthly highlights · {{ highlights.length }}</summary>
        <p class="section-copy">Slow-moving planets form longer contacts. Choose one to see its day.</p>
        <button v-for="{ event, row } in highlights" :key="event.label + event.at" @click="choose(row.noon)">
          {{ row.noon.toLocaleDateString() }} · {{ event.label }}
        </button>
      </details>
      <div class="spread">
        <strong>{{
          date.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })
        }}</strong>
        <button @click="choose(new Date())">Today</button>
      </div>
      <template v-if="current">
        <p>
          {{ current.sky.moon.phaseName }} · {{ current.sky.moon.illumination }}% lit · Retrograde
          {{ retrogrades }}
        </p>
        <p>{{ buildHoroscopeReading(chart, current.sky) }}</p>
        <p v-if="current.nearest" class="section-copy">
          Closest at noon · {{ describe(current.nearest) }} ({{ current.nearest.orb }}°)
        </p>
        <details open>
          <summary>Transit peaks · {{ current.events.length }}</summary>
          <p class="section-copy">
            Times are estimates. Import a calendar file for a 30-minute alert if your calendar supports it.
          </p>
          <div v-for="event in current.events" :key="event.label + event.at" class="spread">
            <span>{{ clock(event.at) }} · {{ event.label }}</span>
            <button @click="remind(event)">Add to calendar</button>
          </div>
          <button v-if="next" @click="choose(next.noon)">
            Next peak this month · {{ next.noon.toLocaleDateString() }}
          </button>
        </details>
        <details v-if="partner">
          <summary>Shared sky · {{ partner.label }}</summary>
          <p>Your closest contact · {{ describe(current.nearest) }}</p>
          <p>Their closest contact · {{ describe(contacts(partner.chart, current.sky)[0]) }}</p>
          <p>{{ buildHoroscopeReading(partner.chart, current.sky) }}</p>
        </details>
      </template>
      <details v-if="chart.meta.timeAccuracy !== 'unknown'" @toggle="progressOpen = $event.target.open">
        <summary>Secondary progressions</summary>
        <p>One day after birth represents one year of life. Positions use the selected date at local noon.</p>
        <p v-for="body in progressed" :key="body.body">
          {{ body.body }} · {{ body.sign }} {{ body.degreeInSign.toFixed(2) }}°
        </p>
      </details>
      <label for="journal">Journal · {{ key }}</label>
      <textarea
        id="journal"
        v-model="draft"
        rows="4"
        maxlength="5000"
        placeholder="How are you feeling? What stood out?"
      />
      <div class="spread">
        <button @click="save">Save entry</button>
        <button v-if="notes[key]" @click="remove">Delete entry</button>
        <small role="status">{{ status || 'Only on this device · excluded from links' }}</small>
      </div>
      <details v-if="chart.meta.timeAccuracy !== 'unknown'" @toggle="loadAnnual">
        <summary>{{ date.getFullYear() }} · Solar return report</summary>
        <p class="section-copy">
          Calculated at your birthplace for the moment the Sun returns to its natal longitude. Change the
          calendar year to explore another return.
        </p>
        <p v-if="annualError">{{ annualError }}</p>
        <template v-else-if="report">
          <h3>{{ report.at.toLocaleString() }}</h3>
          <p v-for="block in themes" :key="block.id">
            <strong>{{ block.title }}</strong> · {{ block.summary }}
          </p>
          <ChartWheel
            :placements="report.annual.placements"
            :aspects="report.annual.aspects"
            :cusps="report.annual.houseCusps"
            :interpretations="report.annual.interpretations"
          />
          <ReadingCard
            kind="annual report"
            :title="'Solar return · ' + date.getFullYear()"
            :body="themes.map((x) => x.summary).join(' ')"
          />
        </template>
        <p v-else>Finding the return…</p>
      </details>
    </div>
  </section>
</template>
<script setup>
import { ref, computed, watch } from 'vue'
import { calculateCurrentTransits, getUtcDateFromMeta } from '../services/astrology'
import ChartWheel from './ChartWheel.vue'
import ReadingCard from './ReadingCard.vue'
import { dayKey, monthSky, solarReturn, describe, contacts, remind } from '../services/calendar'
import { buildHoroscopeReading } from '../utils/horoscope-reading'
const props = defineProps({ chart: Object, partner: Object })
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
const date = ref(new Date()),
  rows = ref([]),
  error = ref(''),
  report = ref(null),
  annualError = ref('')
const key = computed(() => dayKey(date.value))
const current = computed(() => rows.value.find((r) => r.key === key.value))
const highlights = computed(() =>
  rows.value.flatMap((row) =>
    row.events
      .filter((event) => ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].includes(event.body))
      .map((event) => ({ event, row }))
  )
)
const next = computed(() => rows.value.find((r) => r.key > key.value && r.events.length))
const retrogrades = computed(() => current.value.sky.retrogrades.map((x) => x.body).join(', ') || 'None')
const themes = computed(() =>
  report.value.annual.interpretations.filter((x) => /^(moon|asc|jupiter|saturn):/.test(x.id))
)
const clock = (at) => at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
const notes = ref({}),
  draft = ref(''),
  status = ref('')
watch(draft, () => {
  if (draft.value !== (notes.value[key.value] || '')) status.value = 'Unsaved changes'
})
const storageKey =
  'flat18:journal:' +
  JSON.stringify([props.chart.meta.date, props.chart.meta.time, props.chart.meta.lat, props.chart.meta.lon])
try {
  notes.value = JSON.parse(localStorage.getItem(storageKey) || '{}')
} catch {
  status.value = 'Journal storage unavailable'
}
watch(
  key,
  () => {
    draft.value = notes.value[key.value] || ''
  },
  { immediate: true }
)
function choose(target) {
  if (draft.value !== (notes.value[key.value] || '') && !save()) return
  status.value = ''
  date.value = target
}
function move(n) {
  choose(new Date(date.value.getFullYear(), date.value.getMonth() + n, 1, 12))
}
function save() {
  const updated = { ...notes.value, [key.value]: draft.value }
  if (!draft.value.trim()) delete updated[key.value]
  try {
    localStorage.setItem(storageKey, JSON.stringify(updated))
    notes.value = updated
    status.value = 'Saved on this device'
    return true
  } catch {
    status.value = 'Could not save. Check available storage.'
    return false
  }
}
function remove() {
  if (confirm('Delete this journal entry?')) {
    draft.value = ''
    save()
  }
}
watch(
  () => key.value.slice(0, 7),
  async (_, old, cleanup) => {
    let stale = false
    cleanup(() => {
      stale = true
    })
    rows.value = []
    error.value = ''
    try {
      const data = await monthSky(props.chart, date.value)
      if (!stale) rows.value = data
    } catch {
      if (!stale) error.value = 'Month unavailable. Try another date or reconnect.'
    }
  },
  { immediate: true }
)
const progressOpen = ref(false),
  progressed = ref([])
watch([progressOpen, current], async ([open, row], prev, cleanup) => {
  let stale = false
  cleanup(() => {
    stale = true
  })
  progressed.value = []
  if (!open || !row) return
  try {
    const birth = +getUtcDateFromMeta(props.chart.meta)
    const sky = await calculateCurrentTransits(props.chart, new Date(birth + (row.noon - birth) / 365.2422))
    if (!stale) progressed.value = sky.placements.slice(0, 5)
  } catch {
    error.value = 'Progressions unavailable.'
  }
})
const annualOpen = ref(false)
function loadAnnual(e) {
  annualOpen.value = e.target.open
}
watch([annualOpen, () => date.value.getFullYear()], async ([open, year], old, cleanup) => {
  let stale = false
  cleanup(() => {
    stale = true
  })
  report.value = null
  annualError.value = ''
  if (!open) return
  try {
    const data = await solarReturn(props.chart, year)
    if (!stale) report.value = data
  } catch {
    if (!stale) annualError.value = 'Solar return unavailable for this year.'
  }
})
</script>
<style scoped>
.planner .panel-inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}
.spread {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.calendar {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 3px;
  text-align: center;
}
.calendar span {
  font-size: 12px;
  padding-bottom: 8px;
}
.calendar button,
.spread button,
details > button {
  font: inherit;
  color: inherit;
  background: var(--panel);
  border: 0;
  min-height: 44px;
  cursor: pointer;
  padding: 6px 10px;
}
.calendar button {
  padding: 0;
  position: relative;
}
.calendar .peak:after {
  content: '';
  background: #d44932;
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  left: calc(50% - 2px);
  bottom: 4px;
}
.calendar button:hover, details > button:hover { background: var(--control-hover); }
.calendar .marked {
  text-decoration: underline;
}
.calendar button[aria-pressed='true'],
.spread button:hover {
  background: #171714;
  color: white;
}
details {
  background: var(--control);
  padding: 16px;
}
details > * + * {
  margin-top: 14px;
}
summary,
label {
  font-weight: 700;
  cursor: pointer;
}
textarea {
  background: var(--panel);
  border: 0;
  font: inherit;
  padding: 14px;
  resize: vertical;
  min-width: 0;
}
p {
  line-height: 1.55;
}
</style>
