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

function formatReportText(r: KOLReport): string {
  const p = r.profile;
  const c = r.classification;
  const e = r.engagement;
  const rec = r.recommendation;
  const lines = [
    `KOL Pricing Report — @${r.handle}`,
    ``,
    `━━━━ PROFILE ━━━━`,
    `Name: ${p.name}${p.verified ? " ✓" : ""}`,
    `Joined: ${p.created_at ? new Date(p.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "—"}`,
    `Bio: ${p.description || "—"}`,
    `Followers: ${p.followers_count?.toLocaleString() || "—"}  ·  Following: ${p.following_count?.toLocaleString() || "—"}`,
    `Tweet count: ${p.tweet_count?.toLocaleString() || "—"}`,
    ``,
    `━━━━ VERDICT ━━━━`,
    `Tier: ${c.tier === "S" ? "S · Blue-chip darling" : c.tier === "A" ? "A · Proven converter" : c.tier === "B" ? "B · Solid pick" : c.tier === "C" ? "C · Dice roll" : c.tier === "M" ? "M · Manual review" : "—"}`,
    `Preferred: ${c.preferred ? "Yes" : "No"}`,
    `Excluded: ${c.excluded ? `Yes — ${c.exclusion_reason || "—"}` : "No"}`,
    `Tool builder: ${c.is_tool_builder ? "Yes" : "No"}`,
    ``,
    `━━━━ ENGAGEMENT ━━━━`,
    `Avg engagement: ${e.engagement_rate != null ? (e.engagement_rate * 100).toFixed(2) + "%" : "—"}`,
    `Avg impressions: ${e.avg_impressions?.toLocaleString() || "—"}`,
    ``,
    `━━━━ PRICING ━━━━`,
    `Top pick: ${rec.top_pick_collab}`,
    `Cash range: $${rec.cash_low?.toLocaleString() || "—"} — $${rec.cash_high?.toLocaleString() || "—"}`,
    ``,
  ];
  if (r.dm_template) {
    lines.push(`━━━━ DM TEMPLATE ━━━━`, r.dm_template, ``);
  }
  lines.push(`Generated: ${new Date(r.fetched_at).toLocaleString("en-US")}`);
  lines.push(`Tool: kol-pricing by @antoniayly`);
  return lines.join("\n");
}

async function onCopyReport() {
  if (!report.value) return;
  const text = formatReportText(report.value);
  await navigator.clipboard.writeText(text).then(() => {
    /* could add toast here */
  }).catch(() => {});
}

function onPDF() {
  window.print();
}

function onSave() {
  if (!report.value) return;
  saveRecord(report.value);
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

      <ProfileHeader :k="vm.profile" @copy-report="onCopyReport" @pdf="onPDF" @save="onSave" />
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

@media print {
  .root { background: #fff; }
  main { max-width: 100%; padding: 20px; gap: 12px; }
  .crumb, .actions, .actions-row { display: none !important; }
  .split { display: block; }
  .split > * { margin-bottom: 12px; }
}
</style>
