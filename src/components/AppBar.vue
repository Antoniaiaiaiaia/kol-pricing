<script setup lang="ts">
import { RouterLink } from "vue-router";
import Tag from "./Tag.vue";
import { product } from "../../config/product";
withDefaults(defineProps<{ active?: "analysis" | "records" }>(), {
  active: "analysis",
});
const tabs = [
  { id: "analysis", label: "Analysis", to: "/" },
  { id: "records", label: "Records", to: "/records" },
] as const;
const initials = product.name
  .split(/\s+/)
  .map((p) => p.charAt(0))
  .slice(0, 2)
  .join("")
  .toLowerCase() || "k";
</script>

<template>
  <div class="bar">
    <div class="logo">
      <div class="mark font-display">{{ initials.charAt(0) }}</div>
      <div class="name">
        {{ product.name }} <span class="dim">· KOL Pricing</span>
      </div>
    </div>
    <nav class="tabs">
      <RouterLink
        v-for="t in tabs"
        :key="t.id"
        :to="t.to"
        class="tab"
        :class="{ active: active === t.id }"
        >{{ t.label }}</RouterLink
      >
    </nav>
    <div class="grow" />
    <div class="right">
      <Tag tone="ghost">
        <span class="status-dot" /> X API live
      </Tag>
    </div>
  </div>
</template>

<style scoped>
.bar {
  height: 52px;
  padding: 0 24px;
  background: var(--card);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 24px;
}
.logo { display: flex; align-items: center; gap: 10px; }
.mark {
  width: 24px; height: 24px; border-radius: 6px;
  background: var(--ink); color: #fff;
  display: inline-flex; align-items: center; justify-content: center;
  font-weight: 500; font-size: 15px; letter-spacing: -0.5px;
}
.name { font-size: 14px; font-weight: 700; letter-spacing: -0.2px; }
.dim { color: var(--ink-3); font-weight: 500; }
.tabs { display: flex; gap: 4px; margin-left: 16px; }
.tab {
  padding: 6px 10px; font-size: 13px; font-weight: 600;
  border-radius: 6px; color: var(--ink-2); text-decoration: none;
}
.tab.active { color: var(--ink); background: #f4f2ec; }
.grow { flex: 1; }
.right { display: flex; align-items: center; gap: 10px; }
.status-dot {
  width: 6px; height: 6px; border-radius: 999px; background: var(--green);
}
</style>
