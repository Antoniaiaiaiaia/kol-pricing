<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import AppBar from "@/components/AppBar.vue";
import Btn from "@/components/Btn.vue";
import Icon from "@/components/Icon.vue";
import { parseHandle } from "@/lib/parseHandle";
import { product } from "../../config/product";

const router = useRouter();
const input = ref("");
const focused = ref(false);
const error = ref("");

const canSubmit = computed(() => parseHandle(input.value) !== null);

function submit() {
  const h = parseHandle(input.value);
  if (!h) {
    error.value = "Expected @username or x.com URL";
    return;
  }
  error.value = "";
  router.push({ name: "result", params: { handle: h } });
}

function onKey(e: KeyboardEvent) {
  if (e.key === "Enter") submit();
}

const productName = product.name;
</script>

<template>
  <div class="root">
    <AppBar active="analysis" />
    <main>
      <h1 class="hero font-display">Valuate your KOL marketing intelligently.</h1>
      <p class="sub">
        Paste an X handle, get a {{ productName }}-fit pricing &amp; collab recommendation in
        5&nbsp;seconds.
      </p>

      <div class="input-wrap">
        <div class="input-row" :class="{ focused }">
          <span class="at">@</span>
          <input
            v-model="input"
            @focus="focused = true"
            @blur="focused = false"
            @keydown="onKey"
            placeholder="username or https://x.com/username"
            type="text"
            autocomplete="off"
            spellcheck="false"
          />
          <Btn
            kind="primary"
            size="lg"
            :disabled="!canSubmit"
            @click="submit"
            style="padding-left: 22px; padding-right: 22px;"
          >
            Generate recommendation
            <template #right><Icon name="arrow" color="#fff" /></template>
          </Btn>
        </div>
        <div v-if="error" class="error">{{ error }}</div>
      </div>

      <div class="foot">
        <span>5 tiers · 5 collab types · open methodology</span>
        <span>
          framework by
          <a href="https://x.com/antoniayly" target="_blank" rel="noopener">@antoniayly</a>
        </span>
      </div>
    </main>
  </div>
</template>

<style scoped>
.root { min-height: 100vh; }
main { max-width: 720px; margin: 0 auto; padding: 92px 24px 48px; }
.hero {
  margin: 0 0 12px;
  font-weight: 500;
  font-size: 52px;
  line-height: 1.05;
  letter-spacing: -1.5px;
}
.sub {
  margin: 0; font-size: 17px; color: var(--ink-2);
  line-height: 1.5; font-weight: 400; max-width: 600px;
}
.input-wrap { margin-top: 36px; }
.input-row {
  display: flex; align-items: center; gap: 12px;
  padding: 6px 6px 6px 18px; background: var(--card);
  border: 1px solid var(--line); border-radius: 12px;
  transition: all 0.15s ease;
}
.input-row.focused { border-color: var(--ink); box-shadow: 0 0 0 4px var(--green-soft); }
.at { font-size: 18px; color: var(--ink-3); font-weight: 500; }
input[type="text"] {
  flex: 1; border: none; outline: none; background: transparent;
  font-family: inherit; font-size: 17px; font-weight: 500;
  color: var(--ink); padding: 14px 0; letter-spacing: -0.2px;
}
.error { margin-top: 8px; font-size: 13px; color: var(--red-fg); }
.foot {
  margin-top: 80px; padding-top: 20px;
  border-top: 1px solid var(--line);
  display: flex; align-items: center; justify-content: space-between;
  font-size: 12px; color: var(--ink-3);
}
.foot a {
  color: var(--ink-2); text-decoration: underline;
  text-decoration-color: var(--line); cursor: pointer;
}
</style>
