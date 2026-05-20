<script setup lang="ts">
import { computed } from "vue";
const props = withDefaults(
  defineProps<{ tone?: "neutral" | "green" | "amber" | "red" | "ink" | "ghost"; square?: boolean }>(),
  { tone: "neutral", square: false }
);
const style = computed(() => {
  const tones = {
    neutral: { bg: "#F4F2EC", fg: "var(--ink)", bd: "#ECE9E1" },
    green: { bg: "var(--green-tint)", fg: "var(--green-fg)", bd: "var(--green-border)" },
    amber: { bg: "var(--amber-tint)", fg: "var(--amber-fg)", bd: "var(--amber-border)" },
    red: { bg: "var(--red-tint)", fg: "var(--red-fg)", bd: "var(--red-border)" },
    ink: { bg: "var(--ink)", fg: "#fff", bd: "var(--ink)" },
    ghost: { bg: "transparent", fg: "var(--ink-2)", bd: "var(--line)" },
  }[props.tone];
  return {
    background: tones.bg,
    color: tones.fg,
    border: `1px solid ${tones.bd}`,
    padding: props.square ? "4px 6px" : "3px 8px",
  };
});
</script>

<template>
  <span class="tag" :style="style"><slot /></span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2px;
  border-radius: 4px;
  line-height: 1;
}
</style>
