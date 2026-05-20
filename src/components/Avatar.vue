<script setup lang="ts">
import { computed } from "vue";
import Icon from "./Icon.vue";
const props = withDefaults(
  defineProps<{
    name?: string;
    src?: string;
    size?: number;
    verified?: boolean;
    gold?: boolean;
  }>(),
  { name: "K", size: 64, verified: false, gold: false }
);
const initial = computed(() => (props.name || "K").trim().charAt(0).toUpperCase());
</script>

<template>
  <div class="avatar-wrap" :style="{ width: size + 'px', height: size + 'px' }">
    <img
      v-if="src"
      class="avatar-img"
      :src="src"
      :alt="name"
      :style="{ width: size + 'px', height: size + 'px' }"
      referrerpolicy="no-referrer"
    />
    <div
      v-else
      class="avatar-init font-display"
      :style="{
        width: size + 'px',
        height: size + 'px',
        fontSize: size * 0.42 + 'px',
      }"
    >
      {{ initial }}
    </div>
    <div v-if="verified" class="badge">
      <Icon :name="gold ? 'verifiedGold' : 'verified'" />
    </div>
  </div>
</template>

<style scoped>
.avatar-wrap {
  position: relative;
  display: inline-block;
}
.avatar-img {
  border-radius: 999px;
  object-fit: cover;
  border: 1px solid var(--line);
  display: block;
}
.avatar-init {
  background: #f4f2ec;
  border: 1px solid var(--line);
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ink);
  font-weight: 500;
  letter-spacing: -0.5px;
}
.badge {
  position: absolute;
  right: -2px;
  bottom: 2px;
  background: var(--card);
  border-radius: 999px;
  padding: 1px;
  display: inline-flex;
}
</style>
