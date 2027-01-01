<template>
  <section class="panel daily-horoscope-rail">
    <div class="panel-inner daily-horoscope-rail-inner">
      <div class="daily-horoscope-header">
        <div>
          <h2 class="section-title">Your week ahead</h2>
          <p class="section-copy">Choose a day to explore how its transits connect with your chart.</p>
        </div>

        <div class="daily-horoscope-meta">
          <span class="daily-horoscope-meta-label">Refreshed</span>
          <span class="daily-horoscope-meta-value">{{ refreshedLabel }}</span>
        </div>
      </div>

      <div class="week-picker" role="group" aria-label="Forecast date">
        <button v-for="card in cards" :key="card.key" type="button"
          :aria-pressed="activeKey === card.key" @click="activeKey = card.key">
          <strong>{{ card.dayLabel }}</strong>{{ card.dateLabel }}
        </button>
      </div>
      <div v-if="featuredCard && chart" class="daily-horoscope-feature">
        <div class="daily-horoscope-chart" aria-hidden="true">
          <CoStarStyleChartWheel :embedded="true" :show-chrome="false" :decorative="true" :placements="chart.placements"
            :aspects="chart.aspects" :cusps="chart.houseCusps" />
        </div>

        <article @touchstart.passive="startSwipe" @touchend.passive="finishSwipe" aria-live="polite" class="daily-horoscope-card daily-horoscope-card--featured">
          <div class="daily-horoscope-card-head">
            <div>
              <p class="daily-horoscope-day">{{ featuredCard.dayLabel }}</p>
              <h3 class="daily-horoscope-title">{{ props.profileIdentity.nickname ? `Dear
                ${props.profileIdentity.nickname}, ` : ''}}{{ featuredCard.headline }}</h3>
            </div>
            <p class="daily-horoscope-date">{{ featuredCard.dateLabel }}</p>
          </div>

          <p class="daily-horoscope-copy">{{ featuredCard.copy }}</p>

          <p v-if="featuredCard.contacts.length" class="section-copy"><strong>Try this</strong> · {{ prompt }}</p>
          <details>
            <summary>Why this reading?</summary>
            <p v-if="!featuredCard.contacts.length">No close priority aspect. This reading follows the Moon’s sign.</p>
            <p v-for="a in featuredCard.contacts" :key="a.bodyB">
              Transiting {{ a.bodyA }} · {{ a.type }} · natal {{ a.bodyB }} · {{ a.orb }}° from exact
            </p>
            <small>We highlight up to two contacts within 5° at the refresh time on the selected day. Open Forecast for peak times.</small>
          </details>
          <ReadingCard kind="horoscope" :title="featuredCard.dateLabel+' · '+featuredCard.headline" :body="featuredCard.copy" :name="profileIdentity.nickname" />
          <div v-if="chipItems(featuredCard).length" class="daily-horoscope-footer">
            <span v-for="chip in chipItems(featuredCard)" :key="chip.key"
              :class="['daily-horoscope-chip', chip.type ? `daily-horoscope-chip--${chip.type}` : '']">
              <span v-if="chip.icon || chip.stateIcon" class="daily-horoscope-chip-icons" aria-hidden="true">
                <AstroGlyph v-if="chip.icon" class="daily-horoscope-chip-icon" :kind="chip.iconKind || 'body'"
                  :body="chip.icon" :size="chip.iconSize || 14" />
                <AstroGlyph v-if="chip.stateIcon" class="daily-horoscope-chip-icon daily-horoscope-chip-icon--state"
                  :kind="chip.stateIconKind || 'body'" :body="chip.stateIcon" :size="chip.stateIconSize || 11" />
              </span>
              <span class="daily-horoscope-chip-label">{{ chip.label }}</span>
            </span>
          </div>

          <div v-if="chart.meta.timeAccuracy !== 'unknown'" class="daily-horoscope-actions" aria-label="Daily horoscope actions">
            <button class="button daily-horoscope-action" type="button" @click="emit('go-share')">
              Share your chart
            </button>
            <button class="subtle-button daily-horoscope-action" type="button" @click="emit('go-advanced')">
              Explore chart wheel
            </button>
            <button class="subtle-button daily-horoscope-action" type="button" @click="emit('add-partner')">
              Romance + compatibility
            </button>
            <button class="subtle-button daily-horoscope-action" type="button" :disabled="idealMatchStateBusy"
              :aria-busy="idealMatchStateBusy" @click="handleSeeIdealMatchClick">
              <span v-if="idealMatchStateBusy" class="button-spinner" aria-hidden="true"></span>
              <span>{{ idealMatchStateBusy ? 'Generating match...' : 'See ideal match' }}</span>
            </button>
            <span v-if="idealMatchStateBusy" class="daily-horoscope-action-status">Generating the partner chart…</span>
          </div>
        </article>
      </div>

    </div>
  </section>
</template>

<script setup>
import ReadingCard from './ReadingCard.vue'
defineExpose({showToday: () => { activeKey.value = 'today' }})
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AstroGlyph from './AstroGlyph.vue'
import CoStarStyleChartWheel from './CoStarStyleChartWheel.vue'

const props = defineProps({
  cards: {
    type: Array,
    default: () => []
  },
  chart: {
    type: Object,
    default: null
  },
  profileIdentity: {
    type: Object,
    default: null
  },
  refreshedAt: {
    type: String,
    default: ''
  },
  idealMatchLoading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['go-share', 'go-advanced', 'add-partner', 'see-ideal-match'])

const featuredCard = computed(() => props.cards.find((card) => card.key === activeKey.value) || props.cards[0] || null)
const idealMatchButtonBusy = ref(false)
const idealMatchStateBusy = computed(() => idealMatchButtonBusy.value || props.idealMatchLoading)

const activeKey = ref('today')
const prompt = computed(() => ({
  sun: 'Make time for a project you chose for yourself.',
  moon: 'Name one thing that would make your day more comfortable.',
  venus: 'Tell someone exactly what you appreciated about them.',
  mercury: 'Ask a follow-up question before drawing a conclusion.',
  mars: 'Give one unfinished task ten minutes of focused attention.',
  mc: 'Write down one thing you want your next project to teach you.',
  asc: 'Introduce yourself to someone you usually pass by.',
  saturn: 'Decide which commitment can wait until next week.'
}[featuredCard.value?.contacts[0]?.bodyB] || 'Write down one assumption you would like to revisit.'))

let origin
function startSwipe(event) {
  origin = event.touches.length === 1 ? event.touches[0] : null
}
function finishSwipe(event) {
  if (!origin || event.touches.length) return
  const dx = event.changedTouches[0].clientX - origin.clientX
  const dy = event.changedTouches[0].clientY - origin.clientY
  if (Math.abs(dx) < Math.max(55, Math.abs(dy)*2)) return
  const i = props.cards.findIndex(card => card.key === activeKey.value)
  activeKey.value = props.cards[i - Math.sign(dx)]?.key || activeKey.value
}
function clearIdealMatchBusy() {
  idealMatchButtonBusy.value = false
}

async function handleSeeIdealMatchClick() {
  if (idealMatchButtonBusy.value) return

  idealMatchButtonBusy.value = true
  await nextTick()
  await new Promise((resolve) => {
    window.requestAnimationFrame(() => window.setTimeout(resolve, 0))
  })
  await new Promise((resolve) => window.setTimeout(resolve, 120))

  emit('see-ideal-match')
}

onBeforeUnmount(() => {
  clearIdealMatchBusy()
})

function chipItems(card) {
  if (!card) return []

  if (Array.isArray(card.chips) && card.chips.length) {
    return card.chips.filter((chip) => chip?.label)
  }

  const fallbackChips = []
  if (card.moonLabel) {
    fallbackChips.push({
      key: `${card.key || 'card'}-moon`,
      type: 'moon',
      iconKind: 'body',
      icon: 'moon',
      label: card.moonLabel
    })
  }
  if (card.retrogradeLabel) {
    fallbackChips.push({
      key: `${card.key || 'card'}-retrograde`,
      type: 'retrograde',
      iconKind: 'body',
      icon: 'retrograde',
      label: card.retrogradeLabel
    })
  }

  return fallbackChips
}

watch(
  () => props.idealMatchLoading,
  (value) => {
    if (value) {
      idealMatchButtonBusy.value = true
      return
    }

    if (!idealMatchButtonBusy.value) return
    clearIdealMatchBusy()
  }
)

const refreshedLabel = computed(() => {
  if (!props.refreshedAt) return 'Just now'

  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(new Date(props.refreshedAt))
  } catch (error) {
    return 'Just now'
  }
})
</script>

<style scoped>
.week-picker {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 4px;
}
.week-picker button {
  display: grid;
  gap: 4px;
  padding: 10px 0;
  font: inherit;
  font-size: clamp(11px, 2vw, 14px);
  color: inherit;
  border: 0;
  border-radius: 0;
  background: var(--control);
  cursor: pointer;
}
.week-picker button:hover { background: var(--control-hover); }
.week-picker button[aria-pressed=true] { background: #111; color: white; }
@media (max-width: 820px) {
  .week-picker { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
</style>
