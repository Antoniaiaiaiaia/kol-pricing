<script setup lang="ts">
import AppBar from "../AppBar.vue";
import Skel from "../Skel.vue";
defineProps<{ handle: string }>();
</script>

<template>
  <div class="root">
    <AppBar active="analysis" />
    <main>
      <div class="status">
        <span class="active">
          <span class="status-dot" />
          Analyzing @{{ handle }}
        </span>
        <span class="sep">·</span>
        <span>X API · fetched profile · scoring tier · drafting deal</span>
      </div>
      <div class="profile-skel">
        <div class="row">
          <Skel :w="84" :h="84" :r="999" />
          <div class="meta">
            <Skel :w="220" :h="28" />
            <div class="space" />
            <Skel :w="340" :h="14" />
            <div class="space" />
            <Skel :w="520" :h="12" />
            <div class="space-sm" />
            <Skel :w="380" :h="12" />
          </div>
          <div class="actions">
            <Skel :h="34" />
            <Skel :h="28" />
          </div>
        </div>
        <div class="metrics">
          <div
            v-for="i in 4"
            :key="i"
            class="metric"
            :style="{ animationDelay: (i - 1) * 0.12 + 's' }"
          >
            <Skel :w="80" :h="22" />
            <div class="space" />
            <Skel :w="50" :h="10" />
          </div>
        </div>
      </div>

      <div class="verdict-skel">
        <div class="tier-skel font-display">?</div>
        <div class="vdiv" />
        <div class="vmeta">
          <Skel :w="160" :h="14" />
          <div class="space" />
          <Skel :w="300" :h="20" />
          <div class="space" />
          <Skel :w="620" :h="12" />
          <div class="space-sm" />
          <Skel :w="580" :h="12" />
        </div>
      </div>

      <div class="matrix-skel">
        <Skel :w="220" :h="16" />
        <div class="space" />
        <div class="grid">
          <div class="grid-head"><Skel :w="400" :h="10" /></div>
          <div v-for="i in 5" :key="i" class="grid-row">
            <Skel w="80%" :h="12" />
            <Skel :w="22" :h="22" :r="999" />
            <Skel w="60%" :h="12" />
            <Skel w="60%" :h="12" />
            <Skel w="60%" :h="12" />
            <Skel w="60%" :h="12" />
            <Skel w="90%" :h="10" />
          </div>
        </div>
      </div>

      <div class="footer">
        <span>
          <span class="footer-dot" />
          Scoring tier · usually finishes in 5s
        </span>
      </div>
    </main>
  </div>
</template>

<style scoped>
.root {
  min-height: 100vh;
  color: var(--ink);
}
main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 32px 56px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.status {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: var(--ink-2);
}
.active {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: var(--ink);
}
.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--green);
  animation: pulse 1.2s ease-in-out infinite;
}
.sep {
  color: var(--ink-3);
}
.profile-skel,
.verdict-skel,
.matrix-skel {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 10px;
}
.profile-skel {
  padding: 24px;
}
.row {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}
.meta {
  flex: 1;
}
.actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 180px;
}
.metrics {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.metric {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 14px 16px;
  animation: pulse 1.6s ease-in-out infinite;
}
.verdict-skel {
  padding: 28px;
  display: flex;
  gap: 28px;
  align-items: center;
}
.tier-skel {
  width: 110px;
  height: 78px;
  border-radius: 8px;
  background: #f4f2ec;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  animation: pulse 1.2s ease-in-out infinite;
  font-weight: 500;
  font-size: 36px;
  color: var(--ink-3);
  letter-spacing: -1px;
}
.vdiv {
  width: 1px;
  height: 64px;
  background: var(--line);
}
.vmeta {
  flex: 1;
}
.matrix-skel {
  padding: 20px;
}
.grid {
  border: 1px solid var(--line);
  border-radius: 8px;
  overflow: hidden;
}
.grid-head {
  background: var(--table-head);
  padding: 10px 14px;
}
.grid-row {
  padding: 14px;
  border-top: 1px solid var(--line-soft);
  display: grid;
  grid-template-columns: 160px 64px 1fr 1fr 1fr 90px 1.5fr;
  gap: 12px;
  align-items: center;
}
.footer {
  display: flex;
  justify-content: center;
  padding: 8px 0;
  font-size: 12px;
  color: var(--ink-3);
}
.footer span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.footer-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--green);
  animation: pulse 0.8s ease-in-out infinite;
}
.space {
  height: 10px;
}
.space-sm {
  height: 6px;
}
</style>
