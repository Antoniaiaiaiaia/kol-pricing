<script setup lang="ts">
import type { VerdictVM } from "@/lib/viewModel";
import TierBadge from "../TierBadge.vue";
import Tag from "../Tag.vue";
defineProps<{ v: VerdictVM }>();
</script>

<template>
  <div class="card">
    <div class="left">
      <div class="eyebrow">Tier</div>
      <TierBadge :tier="v.tier" :plus-e="v.plusE" :muted="v.muted" />
      <div class="label">{{ v.tierLabel }}</div>
    </div>
    <div class="divider" />
    <div class="right">
      <div class="row">
        <span class="eyebrow">Fit with your config</span>
        <Tag v-if="v.excluded" tone="red">Out of scope</Tag>
        <Tag v-else-if="v.preferred" tone="green">Preferred fit</Tag>
        <Tag v-else tone="ghost">Neutral</Tag>
      </div>
      <p class="rationale">{{ v.rationale }}</p>
      <div v-if="v.tags.length" class="tags">
        <Tag v-for="t in v.tags" :key="t" tone="ghost">{{ t }}</Tag>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 28px;
  display: flex;
  gap: 28px;
  align-items: stretch;
}
.left { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.eyebrow {
  font-size: 11px; font-weight: 600; color: var(--ink-2);
  letter-spacing: 0.8px; text-transform: uppercase;
}
.label { font-size: 12px; color: var(--ink-2); margin-top: 4px; max-width: 180px; }
.divider { width: 1px; background: var(--line); }
.right { flex: 1; display: flex; flex-direction: column; gap: 14px; }
.row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.rationale {
  margin: 0; font-size: 15px; line-height: 1.55;
  color: var(--ink); font-weight: 500; max-width: 740px;
}
.tags { display: flex; gap: 6px; flex-wrap: wrap; }
</style>
