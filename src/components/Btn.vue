<script setup lang="ts">
import { computed } from "vue";
type Kind = "primary" | "ink" | "ghost" | "danger" | "soft";
type Size = "sm" | "md" | "lg";
const props = withDefaults(
  defineProps<{ kind?: Kind; size?: Size; full?: boolean }>(),
  { kind: "ghost", size: "md", full: false }
);
const sz = computed(
  () =>
    ({
      sm: { pad: "6px 10px", fs: 12, h: 28 },
      md: { pad: "8px 14px", fs: 13, h: 34 },
      lg: { pad: "14px 18px", fs: 15, h: 48 },
    } as const)[props.size]
);
const kinds = computed(
  () =>
    ({
      primary: { bg: "var(--green)", fg: "#fff", bd: "var(--green)" },
      ink: { bg: "var(--ink)", fg: "#fff", bd: "var(--ink)" },
      ghost: { bg: "var(--card)", fg: "var(--ink)", bd: "var(--line)" },
      danger: { bg: "var(--red)", fg: "#fff", bd: "var(--red)" },
      soft: { bg: "#F4F2EC", fg: "var(--ink)", bd: "#ECE9E1" },
    } as const)[props.kind]
);
</script>

<template>
  <button
    class="btn"
    :class="{ full, primary: kind === 'primary' }"
    :style="{
      padding: sz.pad,
      fontSize: sz.fs + 'px',
      height: sz.h + 'px',
      background: kinds.bg,
      color: kinds.fg,
      border: `1px solid ${kinds.bd}`,
      borderRadius: size === 'lg' ? '8px' : '6px',
    }"
  >
    <slot name="left" />
    <slot />
    <slot name="right" />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 600;
  letter-spacing: -0.1px;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}
.btn.full {
  width: 100%;
}
.btn.primary:hover {
  background: var(--green-dim) !important;
  border-color: var(--green-dim) !important;
  box-shadow: 0 4px 12px rgba(26, 177, 115, 0.28);
}
.btn:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}
</style>
