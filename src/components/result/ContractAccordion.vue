<script setup lang="ts">
import { ref } from "vue";
import Card from "../Card.vue";
import Tag from "../Tag.vue";
import Icon from "../Icon.vue";
const props = withDefaults(
  defineProps<{ items: { title: string; detail?: string }[]; open?: boolean }>(),
  { open: false }
);
const isOpen = ref(props.open);
</script>

<template>
  <Card :pad="0" :style="{ overflow: 'hidden' }">
    <button class="head" @click="isOpen = !isOpen">
      <div class="left">
        <div class="title">Contract requirements</div>
        <Tag tone="ghost">{{ items.length }} items</Tag>
      </div>
      <div class="right">
        <span class="hint">Copy as Notion checklist</span>
        <Icon name="chev" color="var(--ink-2)" :rotate="isOpen ? 180 : 0" />
      </div>
    </button>
    <div v-if="isOpen" class="body">
      <ul>
        <li v-for="(it, i) in items" :key="i" :class="{ last: i === items.length - 1 }">
          <span class="check" />
          <div>
            <div class="t">{{ it.title }}</div>
            <div v-if="it.detail" class="d">{{ it.detail }}</div>
          </div>
        </li>
      </ul>
    </div>
  </Card>
</template>

<style scoped>
.head {
  width: 100%;
  background: transparent;
  border: none;
  padding: 18px 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: inherit;
}
.left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.title {
  font-size: 16px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: -0.2px;
}
.right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.hint {
  font-size: 12px;
  color: var(--ink-2);
  font-weight: 500;
}
.body {
  padding: 0 20px 20px;
  border-top: 1px solid var(--line);
}
ul {
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
}
li {
  padding: 12px 0;
  border-bottom: 1px dashed var(--line);
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
li.last {
  border-bottom: none;
}
.check {
  flex-shrink: 0;
  margin-top: 2px;
  width: 16px;
  height: 16px;
  border-radius: 4px;
  border: 1.5px solid var(--line);
  background: var(--card);
}
.t {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}
.d {
  font-size: 12px;
  color: var(--ink-2);
  margin-top: 2px;
}
</style>
