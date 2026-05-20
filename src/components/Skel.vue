<script setup lang="ts">
withDefaults(
  defineProps<{ w?: string | number; h?: number; r?: number }>(),
  { w: "100%", h: 12, r: 4 }
);
</script>

<template>
  <div
    class="skel"
    :style="{
      width: typeof w === 'number' ? w + 'px' : w,
      height: h + 'px',
      borderRadius: r + 'px',
    }"
  />
</template>

<style scoped>
.skel {
  background: linear-gradient(90deg, #eceae3 0%, #f6f4ed 50%, #eceae3 100%);
  background-size: 200% 100%;
  animation: skel 1.4s ease-in-out infinite;
}
</style>
