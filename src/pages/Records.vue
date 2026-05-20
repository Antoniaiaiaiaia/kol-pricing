<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import AppBar from "@/components/AppBar.vue";
import Tag from "@/components/Tag.vue";
import Btn from "@/components/Btn.vue";
import Avatar from "@/components/Avatar.vue";
import Icon from "@/components/Icon.vue";
import { listRecords, deleteRecord, clearRecords, type LocalRecord } from "@/lib/records";
import { fmtCashRange, fmtCollab, fmtRelativeTime } from "@/lib/format";

const router = useRouter();
const records = ref<LocalRecord[]>([]);
const tierFilter = ref("All");
const search = ref("");

const TIER_FILTERS = ["All", "T", "N", "B", "I", "M"];

const filtered = computed(() =>
  records.value.filter((r) => {
    if (tierFilter.value !== "All" && r.tier !== tierFilter.value) return false;
    if (search.value) {
      const q = search.value.toLowerCase();
      if (!r.handle.includes(q) && !r.name.toLowerCase().includes(q)) return false;
    }
    return true;
  })
);

function refresh() {
  records.value = listRecords();
}
onMounted(refresh);

function tierTone(tier: string, critical: boolean, excluded: boolean): "green" | "red" | "ink" | "ghost" {
  if (excluded || critical) return "red";
  if (tier === "M") return "ink";
  return "ghost";
}

function open(handle: string) {
  router.push({ name: "result", params: { handle } });
}

function remove(handle: string, e: Event) {
  e.stopPropagation();
  deleteRecord(handle);
  refresh();
}

function wipe() {
  if (!records.value.length) return;
  if (!confirm(`Clear all ${records.value.length} records? This cannot be undone.`)) return;
  clearRecords();
  refresh();
}
</script>

<template>
  <div class="root">
    <AppBar active="records" />
    <main>
      <div class="head">
        <div>
          <h1 class="title font-display">Records</h1>
          <p class="lede">
            <b>{{ records.length }}</b> KOL{{ records.length === 1 ? "" : "s" }} analyzed
            on this device.
            <span class="hint">Stored locally — clearing browser data wipes them.</span>
          </p>
        </div>
        <div class="head-actions">
          <Btn v-if="records.length" kind="ghost" @click="wipe">
            <template #left><Icon name="x" /></template>Clear all
          </Btn>
          <Btn kind="ink" @click="router.push('/')">
            New analysis<template #right><Icon name="arrow" color="#fff" /></template>
          </Btn>
        </div>
      </div>

      <div v-if="records.length" class="filters">
        <div class="search">
          <Icon name="search" color="var(--ink-2)" />
          <input v-model="search" placeholder="Search handle or name…" />
        </div>
        <button
          v-for="t in TIER_FILTERS"
          :key="t"
          class="chip"
          :class="{ active: tierFilter === t }"
          @click="tierFilter = t"
        >
          {{ t }}
        </button>
      </div>

      <div v-if="records.length" class="table">
        <div class="thead">
          <span>KOL</span>
          <span>Tier</span>
          <span>Top pick</span>
          <span>Cash</span>
          <span>Verdict</span>
          <span>Analyzed</span>
          <span />
        </div>
        <div
          v-for="(r, i) in filtered"
          :key="r.handle"
          class="trow"
          :class="{ last: i === filtered.length - 1 }"
          @click="open(r.handle)"
        >
          <div class="kol">
            <Avatar :name="r.name" :src="r.avatar_url" :size="28" />
            <div class="kol-info">
              <div class="name">{{ r.name }}</div>
              <div class="handle">@{{ r.handle }}</div>
            </div>
          </div>
          <span>
            <Tag :tone="tierTone(r.tier, r.warnings_critical, r.excluded)">
              {{ r.tier }}<template v-if="r.is_tool_builder">+E</template>
            </Tag>
          </span>
          <span class="pick" :class="{ dim: r.top_pick === 'skip' }">{{ fmtCollab(r.top_pick) }}</span>
          <span class="cash" :class="{ dim: r.cash_low === 0 && r.cash_high === 0 }">{{
            fmtCashRange(r.cash_low, r.cash_high)
          }}</span>
          <span>
            <Tag :tone="r.recommended_tone === 'ink' ? 'ink' : r.recommended_tone === 'green' ? 'green' : r.recommended_tone === 'red' ? 'red' : 'amber'">{{
              r.recommended_label
            }}</Tag>
          </span>
          <span class="updated">{{ fmtRelativeTime(r.fetched_at) }}</span>
          <span class="more" @click="(e) => remove(r.handle, e)" title="Remove from records">×</span>
        </div>
        <div v-if="!filtered.length" class="empty">No records match. Clear the filter.</div>
      </div>

      <div v-else class="empty-state">
        <div class="empty-illus">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <rect x="8" y="10" width="32" height="28" rx="3" stroke="var(--ink-3)" stroke-width="1.5" />
            <path d="M16 18h16M16 24h12M16 30h8" stroke="var(--ink-3)" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </div>
        <div class="empty-title">No records yet.</div>
        <div class="empty-lede">
          Every KOL you analyze gets saved here automatically. Records live in your browser only —
          they don't sync between devices.
        </div>
        <Btn kind="ink" @click="router.push('/')">
          Analyze your first KOL<template #right><Icon name="arrow" color="#fff" /></template>
        </Btn>
      </div>
    </main>
  </div>
</template>

<style scoped>
.root { min-height: 100vh; }
main { max-width: 1200px; margin: 0 auto; padding: 32px 32px 56px; }
.head { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 20px; }
.title { margin: 0; font-weight: 500; font-size: 36px; letter-spacing: -0.8px; }
.lede { margin: 6px 0 0; font-size: 14px; color: var(--ink-2); }
.lede b { color: var(--ink); font-weight: 700; }
.hint { color: var(--ink-3); margin-left: 6px; }
.head-actions { display: flex; gap: 8px; }
.filters {
  display: flex; align-items: center; gap: 10px; padding: 12px;
  background: var(--card); border: 1px solid var(--line); border-radius: 8px;
  margin-bottom: 12px; flex-wrap: wrap;
}
.search {
  display: inline-flex; align-items: center; gap: 8px; padding: 6px 10px;
  background: var(--table-head); border: 1px solid var(--line); border-radius: 6px;
  min-width: 240px; flex: 1;
}
.search input {
  flex: 1; border: none; outline: none; background: transparent;
  font: inherit; font-size: 13px; color: var(--ink);
}
.chip {
  padding: 6px 10px; font-size: 12px; font-weight: 600; border-radius: 6px;
  border: 1px solid var(--line); background: var(--card); color: var(--ink-2);
}
.chip.active { border-color: var(--ink); background: var(--ink); color: #fff; }
.table { background: var(--card); border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
.thead, .trow {
  display: grid;
  grid-template-columns: 1.6fr 80px 1fr 1fr 1.2fr 100px 30px;
  align-items: center; gap: 12px;
}
.thead {
  padding: 12px 16px; background: var(--table-head);
  border-bottom: 1px solid var(--line);
  font-size: 11px; font-weight: 700; color: var(--ink-2);
  letter-spacing: 0.6px; text-transform: uppercase;
}
.trow {
  padding: 14px 16px; border-bottom: 1px solid var(--line-soft);
  font-size: 13px; cursor: pointer; transition: background 0.1s ease;
}
.trow:hover { background: var(--table-head); }
.trow.last { border-bottom: none; }
.kol { display: flex; align-items: center; gap: 10px; min-width: 0; }
.kol-info { min-width: 0; }
.name { font-size: 13px; font-weight: 700; color: var(--ink); letter-spacing: -0.1px; }
.handle { font-size: 11px; color: var(--ink-3); }
.pick { font-weight: 600; color: var(--ink); }
.pick.dim { color: var(--ink-3); }
.cash { font-weight: 700; color: var(--ink); letter-spacing: -0.2px; }
.cash.dim { color: var(--ink-3); }
.updated { color: var(--ink-2); font-size: 12px; }
.more {
  color: var(--ink-3); text-align: center; font-size: 16px;
  font-weight: 700; padding: 0 4px; border-radius: 4px;
}
.more:hover { color: var(--red); background: var(--red-tint); }
.empty { padding: 40px; text-align: center; font-size: 13px; color: var(--ink-3); }
.empty-state {
  background: var(--card); border: 1px solid var(--line);
  border-radius: 12px; padding: 60px 40px; text-align: center;
}
.empty-illus { margin-bottom: 16px; }
.empty-title {
  font-family: "PT Serif", serif; font-size: 24px; font-weight: 500;
  color: var(--ink); letter-spacing: -0.6px; margin-bottom: 8px;
}
.empty-lede {
  font-size: 14px; color: var(--ink-2); line-height: 1.55;
  max-width: 420px; margin: 0 auto 24px;
}
</style>
