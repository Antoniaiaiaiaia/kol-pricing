<script setup lang="ts">
import { ref, watch, computed } from "vue";
import { useRouter } from "vue-router";
import AppBar from "@/components/AppBar.vue";
import Tag from "@/components/Tag.vue";
import ProfileHeader from "@/components/result/ProfileHeader.vue";
import VerdictCard from "@/components/result/VerdictCard.vue";
import WarningsPanel from "@/components/result/WarningsPanel.vue";
import CollabMatrix from "@/components/result/CollabMatrix.vue";
import TopPickCard from "@/components/result/TopPickCard.vue";
import ContractAccordion from "@/components/result/ContractAccordion.vue";
import DMCard from "@/components/result/DMCard.vue";
import AuditTrail from "@/components/result/AuditTrail.vue";
import LoadingResult from "@/components/result/LoadingResult.vue";
import ErrorResult from "@/components/result/ErrorResult.vue";
import { lookupKOL, regenerateDM } from "@/lib/api";
import { toResultVM } from "@/lib/viewModel";
import { saveRecord } from "@/lib/records";
import type { KOLReport } from "@/lib/types";

const props = defineProps<{ handle: string }>();
const router = useRouter();

const loading = ref(false);
const report = ref<KOLReport | null>(null);
const errorKind = ref<"private" | "not_found" | "rate_limit" | "generic" | null>(null);
const errorMessage = ref("");

const vm = computed(() => (report.value ? toResultVM(report.value) : null));

async function fetchReport(h: string) {
  loading.value = true;
  errorKind.value = null;
  report.value = null;
  try {
    const r = await lookupKOL(h, { generateDM: true });
    if (r.profile.protected) {
      errorKind.value = "private";
      errorMessage.value = "";
      return;
    }
    report.value = r;
    saveRecord(r);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/not\s*found|404/i.test(msg)) {
      errorKind.value = "not_found";
    } else if (/rate[\s-]?limit|429/i.test(msg)) {
      errorKind.value = "rate_limit";
    } else {
      errorKind.value = "generic";
    }
    errorMessage.value = msg;
  } finally {
    loading.value = false;
  }
}

watch(
  () => props.handle,
  (h) => {
    if (h) fetchReport(h);
  },
  { immediate: true }
);

async function onRegenerate(tone: string) {
  if (!report.value) return;
  try {
    const { dm } = await regenerateDM(report.value.handle, tone);
    report.value = { ...report.value, dm_template: dm };
  } catch (e) {
    console.error("regen failed", e);
  }
}

async function onCopyDM() {
  if (!report.value?.dm_template) return;
  await navigator.clipboard.writeText(report.value.dm_template).catch(() => {});
}
</script>

<template>
  <LoadingResult v-if="loading" :handle="handle" />
  <ErrorResult
    v-else-if="errorKind"
    :handle="handle"
    :kind="errorKind"
    :message="errorMessage"
    @go-home="router.push('/')"
  />
  <div v-else-if="vm" class="root">
    <AppBar active="analysis" />

    <main>
      <div class="crumb">
        <a class="link" @click="router.push('/')">Analyze</a>
        <span class="sep">›</span>
        <span class="now">@{{ vm.handle }}</span>
        <Tag :tone="vm.recommendedTag" :style="{ marginLeft: '8px' }">{{ vm.recommendedLabel }}</Tag>
      </div>

      <ProfileHeader :k="vm.profile" />
      <WarningsPanel
        v-if="vm.warnings.length"
        :warnings="vm.warnings"
        :critical="vm.warningsCritical"
      />
      <VerdictCard :v="vm.verdict" />
      <CollabMatrix :rows="vm.rows" />
      <TopPickCard :pick="vm.pick" />

      <div class="split">
        <ContractAccordion :items="vm.contract" :open="true" />
        <DMCard :dm="vm.dm" @regenerate="onRegenerate" @copy="onCopyDM" />
      </div>

      <AuditTrail :trail="vm.audit" />
    </main>
  </div>
</template>

<style scoped>
.root {
  min-height: 100vh;
}
main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 32px 56px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--ink-2);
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
.split {
  display: grid;
  grid-template-columns: 1.1fr 1.4fr;
  gap: 20px;
}
</style>
