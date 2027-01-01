<template>
  <details class="panel">
    <summary>Read my chart · A guided tour</summary>
    <div class="panel-inner">
      <p class="simple-kicker">Chapter {{ index + 1 }} of {{ chapters.length }}</p>
      <h2 class="section-title">{{ chapter.title }}</h2>
      <p>{{ chapter.intro }}</p>
      <article v-for="item in chapter.blocks" :key="item.id">
        <strong>{{ item.title }}</strong>
        <p>{{ item.text || item.summary }}</p>
      </article>
      <p>
        <em>{{ chapter.prompt }}</em>
      </p>
      <div>
        <button class="subtle-button" :disabled="!index" @click="index--">Back</button>
        <button class="button" @click="index = (index + 1) % chapters.length">
          {{ index === chapters.length - 1 ? 'Start again' : 'Next chapter' }}
        </button>
      </div>
    </div>
  </details>
</template>
<script setup>
import { computed, ref } from 'vue'
const props = defineProps({ chart: Object })
const index = ref(0)
const chapters = computed(() =>
  [
    [
      'Identity',
      'Your Sun describes where you tend to find purpose.',
      ['sun'],
      'When do you feel most like yourself?',
    ],
    [
      'Emotions',
      'Your Moon is a starting point for thinking about comfort and belonging.',
      ['moon'],
      'What helps you settle after a long day?',
    ],
    [
      'First impressions',
      'The rising sign describes how you enter unfamiliar situations.',
      ['asc'],
      'How does the first impression you give differ from what you feel?',
    ],
    [
      'Relationships',
      'Read Venus alongside Mercury to compare what you value with how you express it.',
      ['venus', 'mercury'],
      'How could you make a need easier for someone else to understand?',
    ],
    [
      'Work and direction',
      'The Midheaven describes public life. Mars adds the energy behind your choices.',
      ['mc', 'mars'],
      'Which part of your work would you like to be known for?',
    ],
    [
      'Strengths and challenges',
      'Jupiter and Saturn offer two perspectives on growth, through opportunity and through practice.',
      ['jupiter', 'saturn'],
      'Which skill would benefit from a little more structure?',
    ],
  ]
    .map(([title, intro, bodies, prompt]) => ({
      title,
      intro,
      prompt,
      blocks: props.chart.interpretations.filter((item) => bodies.includes(item.id.split(':')[0])),
    }))
    .filter((item) => item.blocks.length)
)
const chapter = computed(() => chapters.value[index.value])
</script>
<style scoped>
summary {
  cursor: pointer;
  padding: 20px;
  font-weight: 700;
}
.panel-inner {
  display: grid;
  gap: 18px;
  line-height: 1.6;
}
button {
  margin: 4px;
}
</style>
