<script setup lang="ts">
import type { AuditVM } from "@/lib/viewModel";
defineProps<{ trail: AuditVM }>();
</script>

<template>
  <div class="audit">
    <span>
      Generated <b>{{ trail.when }}</b> · API call <b>{{ trail.latency }}</b> ·
      Token usage <b>{{ trail.tokens }}</b> · Methodology
      <b>{{ trail.methodology }}</b>
    </span>
    <a class="link">Open Feishu doc ↗</a>
  </div>
</template>

<style scoped>
.audit {
  padding: 14px 0 0;
  border-top: 1px dashed var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--ink-3);
}
.audit b {
  color: var(--ink-2);
  font-weight: 600;
}
.link {
  color: var(--ink-2);
  text-decoration: underline;
  text-decoration-color: var(--line);
  cursor: pointer;
}
</style>
