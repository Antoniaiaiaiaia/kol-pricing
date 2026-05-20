<script setup lang="ts">
import type { ProfileHeaderVM } from "@/lib/viewModel";
import Avatar from "../Avatar.vue";
import Dot from "../Dot.vue";
import Icon from "../Icon.vue";
import Tag from "../Tag.vue";
import Btn from "../Btn.vue";
import Metric from "../Metric.vue";
defineProps<{ k: ProfileHeaderVM }>();
const emit = defineEmits<{
  "copy-report": [];
  pdf: [];
  save: [];
}>();
</script>

<template>
  <div class="card">
    <div class="row">
      <Avatar :name="k.name" :src="k.avatarUrl" :size="84" :verified="k.verified" :gold="k.gold" />
      <div class="meta">
        <div class="head">
          <h2 class="name">{{ k.name }}</h2>
          <Icon v-if="k.verified" :name="k.gold ? 'verifiedGold' : 'verified'" />
          <Tag tone="ghost">@{{ k.handle }}</Tag>
        </div>
        <div class="line">
          <template v-if="k.location"><span>{{ k.location }}</span><Dot tone="var(--ink-3)" :size="3" /></template>
          <span>Joined {{ k.joined }}</span>
          <Dot tone="var(--ink-3)" :size="3" />
          <span>{{ k.handleAge }}</span>
        </div>
        <p v-if="k.bio" class="bio">{{ k.bio }}</p>
      </div>
      <div class="actions">
        <Btn kind="ink" @click="emit('copy-report')"><template #left><Icon name="copy" color="#fff" /></template>Copy full report</Btn>
        <div class="actions-row">
          <Btn kind="ghost" :style="{ flex: 1 }" @click="emit('pdf')"><template #left><Icon name="download" /></template>PDF</Btn>
          <Btn kind="ghost" :style="{ flex: 1 }" @click="emit('save')"><template #left><Icon name="save" /></template>Save</Btn>
        </div>
      </div>
    </div>
    <div class="metrics">
      <Metric v-for="m in k.metrics" :key="m.label" :label="m.label" :value="m.value" :sub="m.sub" :tone="m.tone" dense />
    </div>
  </div>
</template>

<style scoped>
.card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 24px;
}
.row {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}
.meta {
  flex: 1;
  min-width: 0;
}
.head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.name {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: -0.6px;
}
.line {
  margin-top: 6px;
  font-size: 13px;
  color: var(--ink-2);
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.bio {
  margin: 14px 0 0;
  font-size: 14px;
  color: var(--ink-2);
  line-height: 1.5;
  font-weight: 400;
  max-width: 680px;
}
.actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 180px;
}
.actions-row {
  display: flex;
  gap: 8px;
}
.metrics {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
</style>
