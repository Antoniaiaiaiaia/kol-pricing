<script setup lang="ts">
import { computed } from "vue";
const props = withDefaults(
  defineProps<{
    tier?: string;
    plusE?: boolean;
    large?: boolean;
    muted?: boolean;
  }>(),
  { tier: "P", plusE: false, large: true, muted: false }
);
const wrapStyle = computed(() => ({
  border: `1px solid ${props.muted ? "var(--line)" : "var(--ink)"}`,
}));
const tierStyle = computed(() => ({
  padding: props.large ? "14px 22px" : "8px 14px",
  background: props.muted ? "#F4F2EC" : "var(--ink)",
  color: props.muted ? "var(--ink-2)" : "#fff",
  fontSize: props.large ? "48px" : "28px",
}));
const eStyle = computed(() => ({
  padding: props.large ? "0 16px" : "0 10px",
  fontSize: props.large ? "30px" : "20px",
  lineHeight: props.large ? "78px" : "46px",
}));
</script>

<template>
  <div class="tb" :style="wrapStyle">
    <div class="tb-letter font-display" :style="tierStyle">{{ tier }}</div>
    <div v-if="plusE" class="tb-e font-display" :style="eStyle">+E</div>
  </div>
</template>

<style scoped>
.tb {
  display: inline-flex;
  align-items: stretch;
  border-radius: 8px;
  overflow: hidden;
}
.tb-letter {
  font-weight: 500;
  line-height: 1;
  letter-spacing: -1px;
}
.tb-e {
  background: var(--green);
  color: #fff;
  font-weight: 500;
  letter-spacing: -0.5px;
}
</style>
