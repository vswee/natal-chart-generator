<template>
  <div class="row-2 birth-date-time-row">
    <div class="field">
      <label class="label" for="birth-date">Date of birth</label>
      <input id="birth-date" v-model="localForm.date" class="input" type="date" required />
    </div>

    <div class="field">
      <div class="label-row">
        <label class="label" for="birth-time">Time of birth</label>
        <button
          class="info-toggle"
          type="button"
          aria-label="About birth time accuracy"
          @click="emit('time-info')"
        >
          info
        </button>
      </div>
      <input
        id="birth-time"
        v-model="localForm.time"
        class="input"
        type="time"
        :disabled="localForm.timeAccuracy === 'unknown'"
        required
      />
      <select v-model="localForm.timeAccuracy" aria-label="Birth time accuracy" class="select">
        <option value="exact">Exact time</option>
        <option value="approximate">Approximate time</option>
        <option value="unknown">Time unknown</option>
      </select>
    </div>
  </div>

  <div class="field autocomplete">
    <div class="label-row">
      <label class="label" for="birth-address">Birthplace or address</label>
      <button
        class="info-toggle"
        type="button"
        aria-label="About birthplace accuracy"
        @click="emit('location-info')"
      >
        info
      </button>
    </div>
    <input
      id="birth-address"
      v-model="localForm.address"
      class="input"
      type="text"
      placeholder="San Fernando, Trinidad and Tobago"
      :required="!localForm.useManualCoordinates"
    />

    <div v-if="!localForm.useManualCoordinates && isSearching" class="note">Searching locations…</div>
    <div v-if="!localForm.useManualCoordinates && searchError" class="error">
      {{ searchError }}
    </div>

    <ul v-if="!localForm.useManualCoordinates && locationResults.length" class="suggestion-list">
      <li v-for="result in locationResults" :key="result.label" class="suggestion-item">
        <button type="button" class="suggestion-button" @click="emit('select', result)">
          {{ result.label }}
        </button>
      </li>
    </ul>
  </div>

  <div class="advanced-toggle-row">
    <button
      class="text-button advanced-toggle"
      :class="{ 'is-open': advancedOpen }"
      type="button"
      :aria-expanded="advancedOpen"
      aria-controls="birth-advanced"
      @click="emit('toggle')"
    >
      <span>Advanced options</span>
      <span class="chevron-icon" aria-hidden="true">expand_more</span>
    </button>
    <p class="advanced-toggle-copy">House system, manual coordinates, and timezone override.</p>
  </div>

  <div
    v-if="advancedOpen"
    id="birth-advanced"
    class="advanced-section"
    :class="{ 'birth-advanced-panel': !compact }"
  >
    <div class="field">
      <div class="label-row">
        <label class="label" for="house-system">House system</label>
        <button
          class="info-toggle"
          type="button"
          aria-label="About house systems"
          @click="emit('house-info')"
        >
          info
        </button>
      </div>
      <select
        id="house-system"
        :disabled="localForm.timeAccuracy === 'unknown'"
        v-model="localForm.houseSystem"
        class="select"
      >
        <option value="placidus">Placidus</option>
        <option value="whole-sign">Whole Sign</option>
        <option value="koch">Koch</option>
      </select>
    </div>

    <label class="checkbox-label">
      <input v-model="localForm.useManualCoordinates" type="checkbox" />
      Enter coordinates manually
    </label>

    <div v-if="localForm.useManualCoordinates" class="row-2">
      <div class="field">
        <label class="label" for="birth-lat">Latitude</label>
        <input
          id="birth-lat"
          v-model="localForm.lat"
          class="input"
          type="number"
          step="0.0001"
          placeholder="51.5074"
          required
        />
      </div>

      <div class="field">
        <label class="label" for="birth-lon">Longitude</label>
        <input
          id="birth-lon"
          v-model="localForm.lon"
          class="input"
          type="number"
          step="0.0001"
          placeholder="-0.1278"
          required
        />
      </div>
    </div>

    <div class="field">
      <label class="label" for="birth-timezone">Time zone override (optional)</label>
      <input
        id="birth-timezone"
        v-model="localForm.timeZoneOverride"
        class="input"
        type="text"
        placeholder="America/New_York"
        list="timezone-options"
      />
      <datalist id="timezone-options">
        <option value="America/New_York"></option>
        <option value="America/Chicago"></option>
        <option value="America/Denver"></option>
        <option value="America/Los_Angeles"></option>
        <option value="Europe/London"></option>
        <option value="Europe/Paris"></option>
        <option value="Asia/Tokyo"></option>
        <option value="Australia/Sydney"></option>
      </datalist>
    </div>
  </div>
</template>
<script setup>
defineProps({
  localForm: { type: Object, required: true },
  compact: Boolean,
  isSearching: Boolean,
  searchError: String,
  locationResults: Array,
  advancedOpen: Boolean,
})
const emit = defineEmits(['toggle', 'select', 'time-info', 'location-info', 'house-info'])
</script>
