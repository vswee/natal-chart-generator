<template>
  <div class="reading-actions">
    <button class="subtle-button" @click="save">Save {{ kind }} image</button>
    <label v-if="name"><input v-model="includeName" type="checkbox" /> Include {{ name }}</label>
    <small v-if="error" role="alert">{{ error }}</small>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const props = defineProps({ kind: String, title: String, body: String, name: String })
const includeName = ref(false)
const error = ref('')
function save() {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  const ctx = canvas.getContext('2d')
  function wrap(text, font) {
    ctx.font = font
    const lines = ['']
    for (const word of text.split(/\s+/)) {
      if (ctx.measureText(lines.at(-1) + ' ' + word).width > 900) lines.push('')
      lines[lines.length - 1] += (lines.at(-1) ? ' ' : '') + word
    }
    return lines
  }
  const title = wrap(props.title, 'bold 72px Georgia')
  const lines = wrap(props.body, '40px Arial')
  canvas.height = Math.max(1350, 460 + title.length * 88 + lines.length * 58)
  ctx.fillStyle = '#f5f4ef'
  ctx.fillRect(0, 0, 1080, canvas.height)
  ctx.fillStyle = '#bb3926'
  ctx.font = 'bold 30px Arial'
  ctx.fillText('✦   ' + props.kind.toUpperCase(), 80, 114)
  ctx.fillRect(80, 164, 920, 4)
  ctx.fillStyle = '#151515'
  let y = 280
  ctx.font = 'bold 72px Georgia'
  for (const line of title) {
    ctx.fillText(line, 80, y, 920)
    y += 88
  }
  ctx.font = '40px Arial'
  for (const line of lines) {
    ctx.fillText(line, 80, y, 920)
    y += 58
  }
  ctx.font = 'bold 28px Arial'
  ctx.fillText(includeName.value ? props.name : 'Natal Chart', 80, canvas.height - 80, 400)
  ctx.fillText('natal-chart.flat18.app', 650, canvas.height - 80)
  canvas.toBlob((blob) => {
    if (!blob) {
      error.value = 'Image unavailable. Try a shorter reading.'
      return
    }
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = props.kind + '.png'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  })
}
</script>
<style scoped>
.reading-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}
</style>
