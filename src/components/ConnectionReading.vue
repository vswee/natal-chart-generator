<template>
  <section class="panel">
    <div class="panel-inner">
      <p class="simple-kicker">You &amp; {{ name }}</p>
      <h2 class="section-title">How you connect</h2>
      <select class="select" v-model="mode" aria-label="Relationship type">
        <option>Romance</option>
        <option>Friendship</option>
        <option>Family</option>
      </select>
      <article v-for="item in items" :key="item.title">
        <strong>{{ item.title }}</strong>
        <p>{{ item.copy }}</p>
        <small>{{ item.source }}</small>
      </article>
      <ReadingCard
        kind="compatibility"
        :name="name"
        :title="mode"
        :body="items.map((i) => i.title + ' · ' + i.copy).join(' ')"
      />
      <p class="section-copy">
        These prompts use your closest matching aspects. The scores below use the same scale for all
        relationship types.
      </p>
    </div>
  </section>
</template>
<script setup>
import { computed, ref } from 'vue'
import ReadingCard from './ReadingCard.vue'
import { toTitleCase } from '../utils/zodiac'
const props = defineProps({ aspects: Array, name: String })
const mode = ref('Romance')
const tips = {
  Romance: [
    'Ask what a good date looks like before making plans.',
    'Talk about what helps you feel loved.',
    'Make space for a little spontaneity.',
    'Agree on a pause before returning to a disagreement.',
  ],
  Friendship: [
    'Trade one story each before offering advice.',
    'Ask whether your friend wants company or space.',
    'Pick a shared interest to explore together.',
    'Name the specific plan that fell through and agree on a reset.',
  ],
  Family: [
    'Check what each person heard before making a decision.',
    'Ask about a memory you each recall differently.',
    'Build a small tradition around a shared interest.',
    'Separate old family roles from the decision in front of you.',
  ],
}
const items = computed(() =>
  ['mercury', 'moon', 'venus', 'mars'].map((body, i) => {
    const match = props.aspects
      .filter((a) => [a.bodyA, a.bodyB].includes(body))
      .sort((a, b) => a.orb - b.orb)[0]
    const title = [
      'Communication',
      'Emotional connection',
      mode.value === 'Romance' ? 'Attraction' : 'Shared interests',
      'Conflict',
    ][i]
    const tone = !match
      ? ''
      : ['opposition', 'square'].includes(match.type)
      ? 'Different rhythms may need a little negotiation. '
      : match.type === 'conjunction'
      ? 'You may amplify each other’s reactions. '
      : 'You may find a natural rhythm together. '
    return {
      title,
      copy: tone + tips[mode.value][i],
      source: match
        ? 'Your ' +
          toTitleCase(match.bodyA) +
          ' · ' +
          match.type +
          ' · their ' +
          toTitleCase(match.bodyB) +
          ' · ' +
          match.orb +
          '°'
        : 'General prompt · no matching major aspect',
    }
  })
)
</script>
<style scoped>
.panel-inner {
  display: grid;
  gap: 15px;
}
article {
  border-top: 1px solid var(--border-strong);
  padding-top: 14px;
  line-height: 1.5;
}
small {
  color: var(--muted);
}
</style>
