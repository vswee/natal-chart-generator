<template>
  <details class="shelf">
    <summary>Saved charts ({{ list.length }})</summary>
    <p>
      Save a copy before changing birth details. Opening a copy replaces the current chart and connections.
    </p>
    <form @submit.prevent="save">
      <input
        class="input"
        v-model.trim="name"
        placeholder="Chart name"
        aria-label="Chart name"
        maxlength="36"
        required
      />
      <button class="subtle-button" :disabled="!name">Save copy</button>
    </form>
    <div v-for="(item, i) in list" :key="i">
      <button class="subtle-button" @click="open(item)">{{ item.name }}</button>
      <button class="text-button" @click="remove(i)">Delete copy</button>
    </div>
    <p role="status">{{ message }}</p>
  </details>
</template>
<script setup>
import { ref } from 'vue'
const props = defineProps({ record: Object })
const emit = defineEmits(['load'])
const list = ref([]),
  name = ref(''),
  message = ref('')
const key = 'flat18:copies'
try {
  list.value = JSON.parse(localStorage.getItem(key) || '[]')
} catch {
  message.value = 'Storage unavailable'
}
function update(value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    list.value = value
    message.value = 'Saved locally'
  } catch {
    message.value = 'Unable to save. Check storage space.'
  }
}
function save() {
  if (!name.value) return
  update([...list.value, { name: name.value, record: { ...props.record, shareMedia: null } }])
  name.value = ''
}
function open(item) {
  if (confirm('Replace the current chart with this saved copy?')) emit('load', item.record)
}
function remove(i) {
  if (confirm('Delete this copy?')) update(list.value.filter((_, index) => index !== i))
}
</script>
<style scoped>
.shelf {
  font-size: 14px;
  line-height: 1.5;
}
summary {
  font-weight: bold;
  cursor: pointer;
}
form,
div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 10px 0;
}
button {
  overflow-wrap: anywhere;
  min-width: 0;
}
</style>
