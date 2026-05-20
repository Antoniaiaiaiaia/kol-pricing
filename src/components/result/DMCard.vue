<script setup lang="ts">
import Card from "../Card.vue";
import Btn from "../Btn.vue";
import Icon from "../Icon.vue";
defineProps<{ dm: { text: string; highlight?: boolean }[] }>();
const emit = defineEmits<{ regenerate: [tone: string]; copy: [] }>();
</script>

<template>
  <Card eyebrow="DM draft" title="Outreach message">
    <template #right>
      <div class="actions">
        <Btn kind="ghost" size="sm" @click="emit('regenerate', 'default')">Regenerate</Btn>
        <Btn kind="ink" size="sm" @click="emit('copy')"
          ><template #left><Icon name="copy" color="#fff" /></template>Copy DM</Btn
        >
      </div>
    </template>
    <div class="dm-body font-mono">
      <template v-for="(part, i) in dm" :key="i">
        <span v-if="part.highlight" class="hi">{{ part.text }}</span>
        <span v-else>{{ part.text }}</span>
      </template>
    </div>
    <div class="foot">
      <span class="left-foot">
        <Icon name="copy" color="var(--ink-3)" />
        <span class="hint">Personalized references highlighted</span>
      </span>
      <span class="tones">
        tone: <b>warm</b> ·
        <a @click="emit('regenerate', 'casual')">direct</a> ·
        <a @click="emit('regenerate', 'formal')">formal</a>
      </span>
    </div>
  </Card>
</template>

<style scoped>
.actions {
  display: flex;
  gap: 8px;
}
.dm-body {
  background: var(--table-head);
  border: 1px solid var(--line-soft);
  border-radius: 8px;
  padding: 16px 18px;
  font-size: 13px;
  color: var(--ink);
  line-height: 1.65;
  white-space: pre-wrap;
}
.hi {
  background: var(--green-tint);
  color: var(--green-fg);
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 600;
}
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  font-size: 12px;
  color: var(--ink-3);
}
.left-foot {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.hint {
  margin-left: 0;
}
.tones b {
  color: var(--ink);
  font-weight: 600;
}
.tones a {
  color: var(--ink-2);
  text-decoration: underline;
  text-decoration-color: var(--line);
  cursor: pointer;
  margin: 0 2px;
}
</style>
