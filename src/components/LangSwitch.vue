<!-- ============================================================
     LangSwitch.vue — JA / EN 言語切り替え
     位置は指定していません。置きたい場所で親側から配置してください。
============================================================ -->
<template>
  <div class="lang-switch" role="group" :aria-label="t('common.langLabel')">
    <template v-for="(code, i) in SUPPORTED" :key="code">
      <span v-if="i > 0" class="lang-sep" aria-hidden="true">/</span>
      <button
        type="button"
        class="lang-btn"
        :class="{ 'is-active': locale === code }"
        :aria-pressed="locale === code"
        @click="setLocale(code)"
      >{{ code.toUpperCase() }}</button>
    </template>
  </div>
</template>

<script setup>
import { locale, setLocale, SUPPORTED, t } from '../i18n';
</script>

<style scoped>
.lang-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: 'Helvetica Neue', Arial, sans-serif;
}

.lang-btn {
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.62rem;
  font-weight: 400;
  letter-spacing: 0.3em;
  /* letter-spacing の右余白で中心がずれるのを打ち消す */
  text-indent: 0.3em;
  color: #57544e;
  transition: color 0.4s ease;
}

.lang-btn:hover { color: #c9b492; }

.lang-btn.is-active {
  color: #f0ede6;
  cursor: default;
}

.lang-btn:focus-visible {
  outline: 1px solid rgba(201, 180, 146, 0.6);
  outline-offset: 4px;
}

.lang-sep {
  font-size: 0.62rem;
  color: #3f3d38;
  user-select: none;
}
</style>
