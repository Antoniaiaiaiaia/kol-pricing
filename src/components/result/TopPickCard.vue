<script setup lang="ts">
import type { TopPickVM } from "@/lib/viewModel";
import Card from "../Card.vue";
import Btn from "../Btn.vue";
import Icon from "../Icon.vue";
defineProps<{ pick: TopPickVM }>();
</script>

<template>
  <Card accent eyebrow="Top pick" :title="pick.title">
    <template #right>
      <Btn kind="primary" size="sm">Use this deal<template #right><Icon name="arrow" color="#fff" /></template></Btn>
    </template>
    <div class="stats">
      <div
        v-for="s in pick.stats"
        :key="s.label"
        class="stat"
        :class="{ accent: s.accent }"
      >
        <div class="label">{{ s.label }}</div>
        <div class="value">{{ s.value }}</div>
        <div v-if="s.sub" class="sub">{{ s.sub }}</div>
      </div>
    </div>
    <p class="rationale">{{ pick.rationale }}</p>
    <div class="roi">
      <div class="bar-wrap">
        <div class="eyebrow">ROI breakdown</div>
        <div class="bar">
          <div
            v-for="(seg, i) in pick.roi.bar"
            :key="i"
            class="seg"
            :class="{ last: i === pick.roi.bar.length - 1 }"
            :style="{ width: seg.pct + '%', background: seg.color }"
          >
            {{ seg.label }}
          </div>
        </div>
        <div class="legend">
          <span v-for="(seg, i) in pick.roi.bar" :key="i">
            <b>{{ seg.value }}</b> {{ seg.label.toLowerCase() }}
          </span>
        </div>
      </div>
      <div class="vdiv" />
      <div class="multi">
        <div
          class="value"
          :style="{ color: pick.roi.negative ? 'var(--red)' : 'var(--green)' }"
        >
          {{ pick.roi.multiplier }}
        </div>
        <div class="label">expected ROI</div>
        <div v-if="pick.roi.bonus" class="bonus">+ {{ pick.roi.bonus }}</div>
      </div>
    </div>
  </Card>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 18px;
}
.stat {
  padding: 14px;
  background: var(--table-head);
  border: 1px solid var(--line-soft);
  border-radius: 8px;
}
.stat.accent {
  background: var(--green-soft);
  border-color: var(--green-border);
}
.label {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-2);
  letter-spacing: 0.6px;
  text-transform: uppercase;
}
.stat .value {
  font-size: 22px;
  font-weight: 800;
  color: var(--ink);
  margin-top: 4px;
  letter-spacing: -0.6px;
}
.stat.accent .value {
  color: var(--green-fg);
}
.sub {
  font-size: 11px;
  color: var(--ink-3);
  margin-top: 2px;
}
.rationale {
  margin: 0 0 18px;
  font-size: 14px;
  color: var(--ink-2);
  line-height: 1.55;
  font-weight: 500;
}
.roi {
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 16px;
  background: var(--table-head);
  border: 1px solid var(--line-soft);
  border-radius: 8px;
}
.bar-wrap {
  flex: 1;
}
.eyebrow {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-2);
  letter-spacing: 0.6px;
  text-transform: uppercase;
  margin-bottom: 10px;
}
.bar {
  display: flex;
  height: 26px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid var(--line);
}
.seg {
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  padding-left: 8px;
  border-right: 1px solid rgba(255, 255, 255, 0.6);
}
.seg.last {
  border-right: none;
}
.legend {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 11px;
  color: var(--ink-2);
}
.legend b {
  color: var(--ink);
}
.vdiv {
  width: 1px;
  height: 60px;
  background: var(--line);
}
.multi {
  text-align: right;
  min-width: 130px;
}
.multi .value {
  font-size: 44px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -1.5px;
}
.multi .label {
  font-size: 11px;
  color: var(--ink-2);
  font-weight: 600;
  margin-top: 4px;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}
.bonus {
  font-size: 11px;
  color: var(--green);
  font-weight: 600;
  margin-top: 2px;
}
</style>
