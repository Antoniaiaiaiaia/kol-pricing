<script setup lang="ts">
defineProps<{ name: string; color?: string; size?: number; rotate?: number }>();
</script>

<template>
  <svg
    v-if="name === 'copy'"
    :width="size ?? 14"
    :height="size ?? 14"
    viewBox="0 0 16 16"
    fill="none"
  >
    <rect x="4.5" y="4.5" width="8" height="9" rx="1.5" :stroke="color ?? 'currentColor'" />
    <path d="M3 11V3.5A1.5 1.5 0 0 1 4.5 2H10" :stroke="color ?? 'currentColor'" />
  </svg>
  <svg
    v-else-if="name === 'download'"
    :width="size ?? 14"
    :height="size ?? 14"
    viewBox="0 0 16 16"
    fill="none"
  >
    <path
      d="M8 2v8m0 0l-3-3m3 3l3-3M3 13h10"
      :stroke="color ?? 'currentColor'"
      stroke-linecap="round"
    />
  </svg>
  <svg
    v-else-if="name === 'save'"
    :width="size ?? 14"
    :height="size ?? 14"
    viewBox="0 0 16 16"
    fill="none"
  >
    <path
      d="M3 2.5h10v11l-5-3-5 3v-11z"
      :stroke="color ?? 'currentColor'"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'check'"
    :width="size ?? 14"
    :height="size ?? 14"
    viewBox="0 0 16 16"
    fill="none"
  >
    <path
      d="M3 8.5l3 3 7-7"
      :stroke="color ?? 'currentColor'"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'x'"
    :width="size ?? 14"
    :height="size ?? 14"
    viewBox="0 0 16 16"
    fill="none"
  >
    <path
      d="M4 4l8 8M12 4l-8 8"
      :stroke="color ?? 'currentColor'"
      stroke-width="1.5"
      stroke-linecap="round"
    />
  </svg>
  <svg
    v-else-if="name === 'lock'"
    :width="size ?? 12"
    :height="size ?? 12"
    viewBox="0 0 16 16"
    fill="none"
  >
    <rect x="3.5" y="7.5" width="9" height="6" rx="1" :stroke="color ?? 'currentColor'" />
    <path d="M5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5" :stroke="color ?? 'currentColor'" />
  </svg>
  <svg
    v-else-if="name === 'warn'"
    :width="size ?? 14"
    :height="size ?? 14"
    viewBox="0 0 16 16"
    fill="none"
  >
    <path
      d="M8 2l6.5 11.5h-13L8 2z"
      :stroke="color ?? 'currentColor'"
      stroke-linejoin="round"
    />
    <path
      d="M8 6.5v3.5M8 11.8v.2"
      :stroke="color ?? 'currentColor'"
      stroke-linecap="round"
    />
  </svg>
  <svg
    v-else-if="name === 'arrow'"
    :width="size ?? 12"
    :height="size ?? 12"
    viewBox="0 0 16 16"
    fill="none"
  >
    <path
      d="M3 8h10m0 0L9 4m4 4l-4 4"
      :stroke="color ?? 'currentColor'"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'search'"
    :width="size ?? 14"
    :height="size ?? 14"
    viewBox="0 0 16 16"
    fill="none"
  >
    <circle cx="7" cy="7" r="4" :stroke="color ?? 'currentColor'" />
    <path d="M10 10l3 3" :stroke="color ?? 'currentColor'" stroke-linecap="round" />
  </svg>
  <svg
    v-else-if="name === 'chev'"
    :width="size ?? 12"
    :height="size ?? 12"
    viewBox="0 0 16 16"
    fill="none"
    :style="{ transform: `rotate(${rotate ?? 0}deg)`, transition: 'transform .2s' }"
  >
    <path
      d="M4 6l4 4 4-4"
      :stroke="color ?? 'currentColor'"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'verified'"
    :width="size ?? 14"
    :height="size ?? 14"
    viewBox="0 0 22 22"
    fill="none"
  >
    <path
      d="M11 1.5l2.4 2 3.1-.4.4 3.1 2 2.4-2 2.4-.4 3.1-3.1-.4-2.4 2-2.4-2-3.1.4-.4-3.1-2-2.4 2-2.4.4-3.1 3.1.4L11 1.5z"
      fill="#1D9BF0"
    />
    <path
      d="M7 11.2l2.7 2.6L15 8.5"
      stroke="#fff"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      fill="none"
    />
  </svg>
  <svg
    v-else-if="name === 'verifiedGold'"
    :width="size ?? 14"
    :height="size ?? 14"
    viewBox="0 0 22 22"
    fill="none"
  >
    <path
      d="M11 1.5l2.4 2 3.1-.4.4 3.1 2 2.4-2 2.4-.4 3.1-3.1-.4-2.4 2-2.4-2-3.1.4-.4-3.1-2-2.4 2-2.4.4-3.1 3.1.4L11 1.5z"
      fill="#E0A300"
    />
    <path
      d="M7 11.2l2.7 2.6L15 8.5"
      stroke="#fff"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      fill="none"
    />
  </svg>
</template>
