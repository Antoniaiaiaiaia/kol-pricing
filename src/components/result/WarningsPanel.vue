<script setup lang="ts">
import type { WarningVM } from "@/lib/viewModel";
import Icon from "../Icon.vue";
const props = defineProps<{ warnings: WarningVM[]; critical?: boolean }>();
</script>

<template>
  <div
    v-if="warnings.length"
    class="panel"
    :class="{ critical: props.critical }"
  >
    <div class="head">
      <Icon name="warn" :color="critical ? 'var(--red)' : 'var(--amber)'" />
      <div class="title" :style="{ color: critical ? 'var(--red-fg)' : 'var(--amber-fg)' }">
        <template v-if="critical">Critical — recommend skipping</template>
        <template v-else>{{ warnings.length }} caution{{ warnings.length > 1 ? "s" : "" }} on this KOL</template>
      </div>
    </div>
    <ul class="list">
      <li v-for="(w, i) in warnings" :key="i" class="item">
        <span
          class="bullet"
          :style="{ background: w.severity === 'red' ? 'var(--red)' : 'var(--amber)' }"
        />
        <span>
          <b>{{ w.tag }}</b> — <span class="detail">{{ w.detail }}</span>
        </span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.panel {
  background: #fcf7e6;
  border: 1px solid var(--amber-border);
  border-radius: 10px;
  padding: 14px 18px;
}
.panel.critical {
  background: var(--red-soft);
  border-color: var(--red-border);
}
.head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.title {
  font-size: 13px;
  font-weight: 700;
}
.list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.item {
  font-size: 13px;
  color: var(--ink);
  font-weight: 500;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding-left: 24px;
}
.bullet {
  margin-top: 6px;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  flex-shrink: 0;
}
.detail {
  color: var(--ink-2);
}
b {
  font-weight: 700;
}
</style>
