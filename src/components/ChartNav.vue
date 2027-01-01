<template>
  <nav aria-label="Chart navigation">
    <button v-for="item in links" :key="item[0]" @click="emit('go', item[0])">
      <component :is="item[1]" :size="19" />{{ item[0] }}
    </button>
  </nav>
</template>
<script setup>
import { IconSun, IconChartDots3, IconUsers, IconCalendar, IconUser } from '@tabler/icons-vue'
const emit = defineEmits(['go'])
const links = [
  ['Today', IconSun],
  ['My chart', IconChartDots3],
  ['Connections', IconUsers],
  ['Forecast', IconCalendar],
  ['Profile', IconUser],
]
</script>
<style scoped>
nav {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  background: #fafaf8;
  color: #171714;
  border-block: 1px solid #171714;
  position: sticky;
  top: 0;
  z-index: 12;
  margin-bottom: 18px;
}
button {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: center;
  background: none;
  border: 0;
  color: inherit;
  cursor: pointer;
  font: 600 14px Arial;
  padding: 14px 0;
}
button:hover,
button:focus-visible {
  color: #ba3727;
}
@media (max-width: 720px) {
  nav {
    position: fixed;
    inset: auto 0 0;
    margin: 0;
    padding-bottom: env(safe-area-inset-bottom);
  }
  button {
    flex-direction: column;
    font-size: clamp(10px, 2.7vw, 13px);
    padding: 10px 0;
  }
}
</style>
