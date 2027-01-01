<template>
  <section class="panel birth-form-panel no-animate"
    :class="{ 'is-compact': props.compactSummary, 'is-editing': isEditingBirthInfo }">
    <div class="panel-inner">
      <template v-if="props.compactSummary">
        <div v-if="!isEditingBirthInfo" class="birth-summary-compact">
          <p class="birth-summary-kicker">Birth details now live in the profile menu.</p>
          <p class="birth-summary-compact-copy">
            Open the profile menu to review the current chart details, house system and coordinates.
          </p>
          <button class="subtle-button birth-summary-change" type="button" @click="emit('open-editor')">
            Edit birth data
          </button>
        </div>

        <div v-else class="birth-form-overlay modal-overlay" @click.self="closeEditor">
          <div class="modal-card birth-form-modal-card" role="dialog" aria-modal="true"
            aria-labelledby="birth-form-title">
            <div class="birth-form-header">
              <div>
                <h2 id="birth-form-title" class="section-title">Birth data</h2>
                <p class="section-copy">
                  Enter your birth date, time and birthplace. We’ll look up the coordinates and build the chart.
                </p>
              </div>
              <button class="subtle-button birth-summary-close" type="button" @click="isEditingBirthInfo = false">
                Collapse
              </button>
            </div>

            <form class="form-grid birth-form-body" @submit.prevent="submitForm">
              <BirthFields :local-form="localForm" :compact="compactSummary" :advanced-open="advancedOpen"
                :is-searching="isSearching" :search-error="searchError" :location-results="locationResults"
                @toggle="toggleAdvanced" @select="selectLocation" @time-info="showTimeInfo = true"
                @location-info="showLocationInfo = true" @house-info="showHouseInfo = true" />

              <div class="row-flex-2">
                <button class="button" type="submit" :disabled="loading">
                  {{ loading ? 'Calculating…' : 'Generate chart' }}
                </button>
                <button class="subtle-button" type="button" @click="fillExample" :disabled="loading">
                  Load example
                </button>
              </div>
            </form>

            <div v-if="selectedLocation" class="note birth-form-note">
              Chosen location: {{ selectedLocation.label }} · {{ selectedLocation.lat.toFixed(4) }},
              {{ selectedLocation.lon.toFixed(4) }}
            </div>

            <div v-else-if="resolvedLocation" class="note birth-form-note">
              Found location: {{ resolvedLocation.label }} · {{ resolvedLocation.lat.toFixed(4) }},
              {{ resolvedLocation.lon.toFixed(4) }}
            </div>

            <div v-if="error" class="error">
              {{ error }}
            </div>
          </div>
        </div>
      </template>

      <form v-else class="birth-form-form" @submit.prevent="submitForm">
        <section class="birth-form-main">
          <div class="birth-form-panel-head">
            <p class="birth-form-kicker">Birth data</p>
            <!-- <p class="birth-form-rail-copy">
              Enter the core details here. Advanced settings stay tucked away until you open them.
            </p> -->
          </div>

          <div class="birth-form-fields">
            <BirthFields :local-form="localForm" :compact="compactSummary" :advanced-open="advancedOpen"
                :is-searching="isSearching" :search-error="searchError" :location-results="locationResults"
                @toggle="toggleAdvanced" @select="selectLocation" @time-info="showTimeInfo = true"
                @location-info="showLocationInfo = true" @house-info="showHouseInfo = true" />
          </div>

          <div class="row-flex-2 birth-form-actions">
            <button class="button" type="submit" :disabled="loading">
              {{ loading ? 'Calculating…' : 'Generate chart' }}
            </button>
            <button class="subtle-button" type="button" @click="fillExample" :disabled="loading">
              Load example
            </button>
          </div>

          <div v-if="selectedLocation" class="note birth-form-note">
            Chosen location: {{ selectedLocation.label }} · {{ selectedLocation.lat.toFixed(4) }},
            {{ selectedLocation.lon.toFixed(4) }}
          </div>

          <div v-else-if="resolvedLocation" class="note birth-form-note">
            Found location: {{ resolvedLocation.label }} · {{ resolvedLocation.lat.toFixed(4) }},
            {{ resolvedLocation.lon.toFixed(4) }}
          </div>

          <div v-if="error" class="error">
            {{ error }}
          </div>
        </section>

        <aside class="birth-form-rail" aria-hidden="true">
          <div class="birth-form-rail-graphic">
            <div class="birth-form-orbit" aria-hidden="true">
              <span class="birth-form-orbit-ring birth-form-orbit-ring--outer"></span>
              <span class="birth-form-orbit-ring birth-form-orbit-ring--middle"></span>
              <span class="birth-form-orbit-ring birth-form-orbit-ring--inner"></span>
              <span class="birth-form-orbit-core"></span>

              <span class="birth-form-orbit-track birth-form-orbit-track--one">
                <span class="birth-form-orbit-planet birth-form-orbit-planet--one"></span>
              </span>
              <span class="birth-form-orbit-track birth-form-orbit-track--two">
                <span class="birth-form-orbit-planet birth-form-orbit-planet--two"></span>
              </span>
              <span class="birth-form-orbit-track birth-form-orbit-track--three">
                <span class="birth-form-orbit-planet birth-form-orbit-planet--three"></span>
              </span>
              <span class="birth-form-orbit-track birth-form-orbit-track--four">
                <span class="birth-form-orbit-planet birth-form-orbit-planet--four"></span>
              </span>
            </div>
            <div class="birth-form-rail-caption">
              <!-- <p class="birth-form-kicker">Chart field</p> -->
              <p class="birth-form-rail-copy"> Enter a birth date, exact time and birthplace to generate a natal chart with accurate placements and clear readings. </p>
            </div>
          </div>
        </aside>
      </form>

      <div v-if="showHouseInfo" class="modal-overlay" @click.self="showHouseInfo = false">
        <div class="modal-card" role="dialog" aria-modal="true">
          <div class="modal-header">
            <div>
              <p class="modal-kicker">House systems</p>
              <h3 class="modal-title">Why house systems matter</h3>
            </div>
            <button class="subtle-button" type="button" @click="showHouseInfo = false">Close</button>
          </div>

          <p class="modal-copy">
            House systems change the house cusps and the house each planet falls in. They do not change the sign,
            degree or aspects. Different systems can shift the focus between areas such as home, work and
            relationships.
          </p>

          <ul class="modal-list">
            <li><strong>Placidus</strong>: a time-based system and a common modern default.</li>
            <li><strong>Koch</strong>: another time-based system with slightly different cusp maths.</li>
            <li><strong>Whole Sign</strong>: each sign becomes a house, starting from the Ascendant sign.</li>
          </ul>
        </div>
      </div>

      <div v-if="showTimeInfo" class="modal-overlay" @click.self="showTimeInfo = false">
        <div class="modal-card" role="dialog" aria-modal="true">
          <div class="modal-header">
            <div>
              <p class="modal-kicker">Birth time</p>
              <h3 class="modal-title">If you are not sure of the exact time</h3>
            </div>
            <button class="subtle-button" type="button" @click="showTimeInfo = false">Close</button>
          </div>

          <p class="modal-copy">
            Birth time changes the Ascendant and houses, so it can shift the chart quite a bit. If you are unsure, use
            the best time you have or a sensible estimate. Planet positions and aspects will usually stay steady, but
            house placements may change.
          </p>

          <ul class="modal-list">
            <li>Use a birth certificate or hospital record if available.</li>
            <li>If you only know a range, choose the middle as a rough estimate.</li>
            <li>Choose Time unknown to use a noon estimate without houses or rising sign.</li>
          </ul>
        </div>
      </div>

      <div v-if="showLocationInfo" class="modal-overlay" @click.self="showLocationInfo = false">
        <div class="modal-card" role="dialog" aria-modal="true">
          <div class="modal-header">
            <div>
              <p class="modal-kicker">Birthplace</p>
              <h3 class="modal-title">Why location matters</h3>
            </div>
            <button class="subtle-button" type="button" @click="showLocationInfo = false">Close</button>
          </div>

          <p class="modal-copy">
            The birthplace sets the latitude and longitude for the chart, which affects the Ascendant and house cusps.
            The planet sign and degree stay the same, but the house focus can shift if the location is wrong.
          </p>

          <ul class="modal-list">
            <li>Use the city and country where you were born if possible.</li>
            <li>If you only know a nearby city, pick the closest major one.</li>
            <li>Full addresses work too; the app will look up the coordinates automatically.</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import BirthFields from './BirthFields.vue'
import { computed, reactive, ref, watch } from 'vue'
import { searchLocations } from '../services/geocoding'

const props = defineProps({
  loading: Boolean,
  error: String,
  resolvedLocation: Object,
  compactSummary: Boolean,
  savedBirthData: Object,
  editorRequest: Number
})

const emit = defineEmits(['submit', 'open-editor'])

const localForm = reactive({
  date: '',
  time: '',
  timeAccuracy: 'exact',
  address: '',
  houseSystem: 'placidus',
  lat: '',
  lon: '',
  timeZoneOverride: '',
  useManualCoordinates: false
})

const showHouseInfo = ref(false)
const showTimeInfo = ref(false)
const showLocationInfo = ref(false)
const showAdvanced = ref(false)
const isEditingBirthInfo = ref(false)
const locationResults = ref([])
const isSearching = ref(false)
const searchError = ref('')
const selectedLocation = ref(null)
const suppressSearch = ref(false)
let searchTimeout
let activeRequest = 0

const advancedOpen = computed(() => showAdvanced.value || localForm.useManualCoordinates)

function applySavedBirthData(data) {
  if (!data || typeof data !== 'object') {
    localForm.date = ''
    localForm.timeAccuracy = 'exact'
    localForm.time = ''
    localForm.address = ''
    localForm.houseSystem = 'placidus'
    localForm.lat = ''
    localForm.lon = ''
    localForm.timeZoneOverride = ''
    localForm.useManualCoordinates = false
    return
  }

  localForm.date = data.date || ''
  localForm.timeAccuracy = data.timeAccuracy || 'exact'
  localForm.time = data.time || ''
  localForm.address = data.address || ''
  localForm.houseSystem = data.houseSystem || 'placidus'
  localForm.lat = data.lat ?? ''
  localForm.lon = data.lon ?? ''
  localForm.timeZoneOverride = data.timeZoneOverride || ''
  localForm.useManualCoordinates = Boolean(data.useManualCoordinates)
}

watch(
  () => props.compactSummary,
  (value) => {
    if (!value) isEditingBirthInfo.value = false
  }
)

watch(
  () => props.editorRequest,
  () => {
    if (props.compactSummary) isEditingBirthInfo.value = true
  }
)

watch(
  () => props.savedBirthData,
  (value) => {
    applySavedBirthData(value)
  },
  { immediate: true, deep: true }
)

watch(
  () => localForm.address,
  (value) => {
    if (suppressSearch.value) {
      suppressSearch.value = false
      locationResults.value = []
      isSearching.value = false
      searchError.value = ''
      return
    }
    if (localForm.useManualCoordinates) return
    selectedLocation.value = null
    localForm.lat = ''
    localForm.lon = ''

    if (!value || value.trim().length < 3) {
      locationResults.value = []
      return
    }

    clearTimeout(searchTimeout)
    const query = value.trim()
    searchTimeout = setTimeout(async () => {
      const requestId = (activeRequest += 1)
      isSearching.value = true
      searchError.value = ''
      try {
        const results = await searchLocations(query, 5)
        if (requestId !== activeRequest) return
        locationResults.value = results
      } catch (err) {
        if (requestId !== activeRequest) return
        searchError.value = err instanceof Error ? err.message : 'Location search failed.'
        locationResults.value = []
      } finally {
        if (requestId === activeRequest) {
          isSearching.value = false
        }
      }
    }, 350)
  }
)

watch(
  () => localForm.useManualCoordinates,
  (value) => {
    if (!value) return
    clearTimeout(searchTimeout)
    isSearching.value = false
    searchError.value = ''
    locationResults.value = []
    selectedLocation.value = null
  }
)

function submitForm() {
  emit('submit', { ...localForm, time: localForm.timeAccuracy === 'unknown' ? '' : localForm.time })
  if (props.compactSummary) isEditingBirthInfo.value = false
}

function closeEditor() {
  if (props.compactSummary) isEditingBirthInfo.value = false
}

function toggleAdvanced() {
  if (localForm.useManualCoordinates) return
  showAdvanced.value = !showAdvanced.value
}

function selectLocation(result) {
  suppressSearch.value = true
  localForm.address = result.label
  localForm.lat = String(result.lat)
  localForm.lon = String(result.lon)
  localForm.useManualCoordinates = false
  selectedLocation.value = result
  locationResults.value = []
}

function fillExample() {
  suppressSearch.value = true
  locationResults.value = []
  isSearching.value = false
  searchError.value = ''
  selectedLocation.value = null
  localForm.date = '1990-01-05'
  localForm.timeAccuracy = 'exact'
  localForm.time = '15:30'
  localForm.address = 'Port of Spain, Trinidad and Tobago'
  localForm.houseSystem = 'placidus'
  localForm.lat = '10.66'
  localForm.lon = '-61.51'
  localForm.timeZoneOverride = ''
  localForm.useManualCoordinates = true
}
</script>
