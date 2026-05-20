<script setup lang="ts">
withDefaults(defineProps<{ tone?: string; size?: number }>(), {
  tone: "var(--ink-2)",
  size: 6,
});
</script>

<template>
  <span
    class="dot"
    :style="{ background: tone, width: size + 'px', height: size + 'px' }"
  />
</template>

<style scoped>
.dot {
  display: inline-block;
  border-radius: 999px;
  flex-shrink: 0;
}
</style>
