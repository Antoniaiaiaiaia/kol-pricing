<script setup lang="ts">
import { computed } from "vue";
import Dot from "./Dot.vue";
type Tone = "neutral" | "green" | "amber" | "red";
const props = withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    sub?: string;
    tone?: Tone;
    dense?: boolean;
  }>(),
  { tone: "neutral", dense: false }
);
const toneFg = computed(
  () =>
    ({
      neutral: "var(--ink)",
      green: "var(--green-fg)",
      amber: "var(--amber-fg)",
      red: "var(--red-fg)",
    } as Record<Tone, string>)[props.tone]
);
const dotColor = computed(
  () =>
    ({
      neutral: "var(--ink-3)",
      green: "var(--green)",
      amber: "var(--amber)",
      red: "var(--red)",
    } as Record<Tone, string>)[props.tone]
);
</script>

<template>
  <div
    class="metric"
    :style="{ padding: dense ? '12px 14px' : '16px 18px' }"
  >
    <div
      class="value"
      :style="{
        fontSize: dense ? '22px' : '28px',
        color: toneFg,
      }"
    >
      {{ value }}
    </div>
    <div class="row">
      <Dot :tone="dotColor" />
      <span class="label">{{ label }}</span>
    </div>
    <div v-if="sub" class="sub">{{ sub }}</div>
  </div>
</template>

<style scoped>
.metric {
  flex: 1;
  min-width: 0;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 8px;
}
.value {
  font-family: "Figtree", sans-serif;
  font-weight: 800;
  letter-spacing: -0.8px;
  line-height: 1.05;
}
.row {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.label {
  font-size: 11px;
  color: var(--ink-2);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}
.sub {
  font-size: 11px;
  color: var(--ink-3);
  margin-top: 4px;
}
</style>
