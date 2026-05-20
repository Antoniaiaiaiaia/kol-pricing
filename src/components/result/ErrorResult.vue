<script setup lang="ts">
import AppBar from "../AppBar.vue";
import Tag from "../Tag.vue";
import Btn from "../Btn.vue";
import Avatar from "../Avatar.vue";
import Icon from "../Icon.vue";
defineProps<{
  handle: string;
  kind: "private" | "not_found" | "rate_limit" | "generic";
  message?: string;
  suggestions?: { handle: string; name: string; followers: string; verified?: boolean }[];
}>();
const emit = defineEmits<{ retry: []; goHome: [] }>();
</script>

<template>
  <div class="root">
    <AppBar active="analysis" />

    <main>
      <div class="crumb">
        <a class="link">Analyze</a>
        <span class="sep">›</span>
        <span class="now">@{{ handle }}</span>
        <Tag :tone="kind === 'private' ? 'amber' : 'red'" :style="{ marginLeft: '8px' }">
          {{
            kind === "private"
              ? "Private account"
              : kind === "not_found"
              ? "Not found"
              : kind === "rate_limit"
              ? "Rate-limited"
              : "Error"
          }}
        </Tag>
      </div>

      <div class="card">
        <div class="illus">
          <div class="hatched">
            <div class="lock-circle">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect
                  x="7"
                  y="13"
                  width="14"
                  height="10"
                  rx="1.5"
                  stroke="var(--ink)"
                  stroke-width="1.5"
                />
                <path
                  d="M10 13V9.5a4 4 0 0 1 8 0V13"
                  stroke="var(--ink)"
                  stroke-width="1.5"
                />
                <circle cx="14" cy="18" r="1.2" fill="var(--ink)" />
              </svg>
            </div>
          </div>
        </div>

        <h2 class="title font-display">
          <template v-if="kind === 'private'">This account is private.</template>
          <template v-else-if="kind === 'not_found'">We couldn't find that handle.</template>
          <template v-else-if="kind === 'rate_limit'">X API rate-limited.</template>
          <template v-else>Something went wrong.</template>
        </h2>
        <p class="lede">
          <template v-if="kind === 'private'">
            <b>@{{ handle }}</b> has set their tweets to protected. We can't pull engagement,
            impressions, or recent posts — so we can't price them.
          </template>
          <template v-else-if="kind === 'not_found'">
            <b>@{{ handle }}</b> doesn't resolve on X. Try one of the suggestions below or check
            the spelling.
          </template>
          <template v-else>
            {{ message || "Try again in a moment." }}
          </template>
        </p>

        <div class="actions">
          <Btn kind="ink"><template #left><Icon name="copy" color="#fff" /></template>Copy follow-request DM</Btn>
          <Btn kind="ghost"><template #left><Icon name="save" /></template>Snooze 30 days</Btn>
          <Btn kind="ghost" @click="emit('goHome')">Try a different handle</Btn>
        </div>

        <div v-if="kind === 'private'" class="heads-up">
          <Icon name="warn" color="var(--amber)" />
          <span>
            <b>Heads up:</b> manual evaluation is allowed but capped at
            <b>$0 cash + 1× Starter plan</b> until you can access the timeline.
          </span>
        </div>
      </div>

      <div v-if="suggestions?.length" class="suggestions">
        <div class="eyebrow">Did you mean one of these?</div>
        <div class="list">
          <div v-for="s in suggestions" :key="s.handle" class="sug">
            <Avatar :name="s.name" :size="32" :verified="s.verified" />
            <div class="info">
              <div class="name">{{ s.name }}</div>
              <div class="sub">@{{ s.handle }} · {{ s.followers }} followers</div>
            </div>
            <Btn kind="ghost" size="sm">Analyze<template #right><Icon name="arrow" /></template></Btn>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.root {
  min-height: 100vh;
}
main {
  max-width: 720px;
  margin: 0 auto;
  padding: 60px 24px;
}
.crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--ink-2);
  margin-bottom: 28px;
}
.link {
  color: var(--ink-2);
  font-weight: 500;
  cursor: pointer;
}
.sep {
  color: var(--ink-3);
}
.now {
  color: var(--ink);
  font-weight: 600;
}
.card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 40px;
  text-align: center;
}
.illus {
  display: inline-block;
  margin-bottom: 24px;
}
.hatched {
  width: 140px;
  height: 140px;
  border-radius: 16px;
  background: repeating-linear-gradient(45deg, #f4f2ec, #f4f2ec 8px, #eceae3 8px, #eceae3 16px);
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
}
.lock-circle {
  width: 60px;
  height: 60px;
  border-radius: 999px;
  background: var(--card);
  border: 1px solid var(--line);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.title {
  margin: 0;
  font-weight: 500;
  font-size: 32px;
  letter-spacing: -0.8px;
}
.lede {
  margin: 12px auto 28px;
  max-width: 480px;
  font-size: 15px;
  line-height: 1.55;
  color: var(--ink-2);
}
.lede b {
  color: var(--ink);
  font-weight: 700;
}
.actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 28px;
}
.heads-up {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: var(--table-head);
  border: 1px dashed var(--line);
  border-radius: 8px;
  font-size: 12px;
  color: var(--ink-2);
  text-align: left;
  max-width: 460px;
}
.heads-up b {
  color: var(--ink);
  font-weight: 700;
}
.suggestions {
  margin-top: 32px;
}
.eyebrow {
  font-size: 12px;
  color: var(--ink-2);
  font-weight: 600;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  margin-bottom: 10px;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sug {
  padding: 12px 14px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}
.info {
  flex: 1;
  min-width: 0;
}
.name {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
}
.sub {
  font-size: 12px;
  color: var(--ink-3);
}
</style>
