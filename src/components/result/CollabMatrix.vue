<script setup lang="ts">
import type { CollabRowVM } from "@/lib/viewModel";
import Card from "../Card.vue";
import Tag from "../Tag.vue";
import Icon from "../Icon.vue";
defineProps<{ rows: CollabRowVM[] }>();
const cols = ["Type", "Fit", "Cash", "Term", "Note"];
</script>

<template>
  <Card eyebrow="Collaboration matrix" title="What kind of deal to offer">
    <template #right>
      <Tag tone="ghost">reference pricing — edit in config/pricing</Tag>
    </template>
    <div class="wrap">
      <div class="header">
        <div v-for="c in cols" :key="c">{{ c }}</div>
      </div>
      <div
        v-for="(r, i) in rows"
        :key="r.collab_type"
        class="row"
        :class="{ rec: r.fit === 'rec', last: i === rows.length - 1 }"
        :style="{ opacity: r.locked ? 0.55 : 1 }"
      >
        <div class="cell type" :class="{ bold: r.fit === 'rec' }">
          <Icon v-if="r.locked" name="lock" color="var(--ink-3)" />
          {{ r.type }}
        </div>
        <div class="cell">
          <span v-if="r.fit === 'rec'" class="badge rec-badge"><Icon name="check" color="#fff" /></span>
          <span v-else-if="r.fit === 'ok'" class="badge ok-badge">·</span>
          <span v-else-if="r.fit === 'red'" class="badge red-badge"><Icon name="x" color="var(--red)" /></span>
          <span v-else class="badge no-badge"><Icon name="x" color="var(--ink-3)" /></span>
        </div>
        <div class="cell cash" :class="{ dim: r.cash === '—' }">{{ r.cash }}</div>
        <div class="cell term">{{ r.term }}</div>
        <div class="cell note">{{ r.note }}</div>
      </div>
    </div>
  </Card>
</template>

<style scoped>
.wrap { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
.header {
  display: grid;
  grid-template-columns: 200px 64px 1fr 110px 2fr;
  background: var(--table-head);
  font-size: 11px; font-weight: 700; color: var(--ink-2);
  letter-spacing: 0.6px; text-transform: uppercase;
  padding: 10px 14px; border-bottom: 1px solid var(--line);
}
.row {
  display: grid;
  grid-template-columns: 200px 64px 1fr 110px 2fr;
  align-items: center; padding: 14px;
  border-bottom: 1px solid var(--line-soft);
  background: var(--card); font-size: 13px;
}
.row.last { border-bottom: none; }
.row.rec {
  background: var(--green-soft);
  box-shadow: inset 3px 0 0 var(--green);
  padding: 18px 14px;
}
.cell.type { font-weight: 600; color: var(--ink); display: flex; align-items: center; gap: 8px; }
.cell.type.bold { font-weight: 700; }
.cell.cash { font-weight: 700; color: var(--ink); letter-spacing: -0.2px; }
.cell.term { color: var(--ink-2); font-size: 12px; font-weight: 500; }
.cell.note { color: var(--ink-2); font-size: 12px; line-height: 1.4; }
.cell.dim { color: var(--ink-3); }
.badge {
  width: 22px; height: 22px; border-radius: 999px;
  display: inline-flex; align-items: center; justify-content: center;
}
.rec-badge { background: var(--green); color: #fff; }
.ok-badge { background: var(--amber-tint); color: var(--amber); font-size: 14px; font-weight: 800; }
.red-badge { background: var(--red-tint); color: var(--red); }
.no-badge { background: #f4f2ec; color: var(--ink-3); }
</style>
