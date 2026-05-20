<script setup lang="ts">
import { computed } from "vue";
const props = withDefaults(
  defineProps<{
    title?: string;
    eyebrow?: string;
    accent?: boolean;
    tint?: string;
    pad?: number;
  }>(),
  { accent: false, pad: 20 }
);
const sectionStyle = computed(() => ({
  background: props.tint || "var(--card)",
  border: `1px solid ${props.accent ? "var(--green)" : "var(--line)"}`,
  ...(props.accent ? { boxShadow: "inset 4px 0 0 0 var(--green)" } : {}),
}));
const headerStyle = computed(() => ({
  padding: `${props.pad - 4}px ${props.pad}px ${props.pad - 12}px`,
}));
const bodyStyle = computed(() => ({
  padding: `0 ${props.pad}px ${props.pad}px`,
}));
const hasHeader = computed(() => !!(props.title || props.eyebrow));
</script>

<template>
  <section class="card" :style="sectionStyle">
    <header v-if="hasHeader" class="card-head" :style="headerStyle">
      <div>
        <div v-if="eyebrow" class="eyebrow">{{ eyebrow }}</div>
        <h3 v-if="title" class="title">{{ title }}</h3>
      </div>
      <slot name="right" />
    </header>
    <div :style="bodyStyle">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.card {
  border-radius: 8px;
}
.card-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}
.eyebrow {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-2);
  letter-spacing: 0.8px;
  text-transform: uppercase;
  margin-bottom: 4px;
}
.title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.3px;
  color: var(--ink);
}
</style>
