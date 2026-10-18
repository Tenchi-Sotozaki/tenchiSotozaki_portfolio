<template>
  <div class="profile-page">

    <!-- 質感レイヤー -->
    <div class="grain"></div>

    <!-- ヘッダー -->
    <header class="page-header">
      <router-link to="/" class="header-title">{{ t('common.siteTitle') }}</router-link>
      <div class="header-right">
        <router-link to="/works" class="header-link">{{ t('profile.headerLink') }}</router-link>
        <LangSwitch />
      </div>
    </header>

    <main class="profile-main">

      <!-- ① 自己紹介 -->
      <section class="section">
        <p class="section-index">{{ t('profile.aboutIndex') }}</p>
        <h1 class="profile-heading">{{ t('profile.heading') }}</h1>
        <p class="profile-kana">{{ t('profile.subheading') }}</p>
        <div class="profile-text">
          <p>{{ t('profile.bio1') }}</p>
          <p>{{ t('profile.bio2') }}</p>
        </div>
        <dl class="profile-meta">
          <div><dt>{{ t('profile.metaBaseLabel') }}</dt><dd>{{ t('profile.metaBaseValue') }}</dd></div>
          <div><dt>{{ t('profile.metaBornLabel') }}</dt><dd>{{ t('profile.metaBornValue') }}</dd></div>
          <div><dt>{{ t('profile.metaStudioLabel') }}</dt><dd>{{ t('profile.metaStudioValue') }}</dd></div>
        </dl>
      </section>

      <!-- ② やっている活動 -->
      <section class="section">
        <p class="section-index">{{ t('profile.activitiesIndex') }}</p>

        <router-link
          v-for="act in activities"
          :key="act.no"
          :to="act.to"
          class="activity"
        >
          <span class="activity-no">{{ act.no }}</span>
          <div class="activity-body">
            <h2 class="activity-title">{{ t(act.titleKey) }}</h2>
            <p class="activity-desc">{{ t(act.descKey) }}</p>
          </div>
          <span class="activity-arrow">→</span>
        </router-link>
      </section>

    </main>

    <footer class="page-footer">
      <p>{{ t('common.studio') }} {{ t('common.copyright') }}</p>
    </footer>

  </div>
</template>

<script setup>
import { t } from '../i18n';
import LangSwitch from '../components/LangSwitch.vue';

const activities = [
  { no: 'Ⅰ', to: '/works?category=Movie',     titleKey: 'profile.act1Title', descKey: 'profile.act1Desc' },
  { no: 'Ⅱ', to: '/works?category=Live',      titleKey: 'profile.act2Title', descKey: 'profile.act2Desc' },
  { no: 'Ⅲ', to: '/works?category=CoverArt',  titleKey: 'profile.act3Title', descKey: 'profile.act3Desc' },
  { no: 'Ⅳ', to: '/works?category=Music',     titleKey: 'profile.act4Title', descKey: 'profile.act4Desc' },
];
</script>

<style scoped>
.profile-page {
  position: relative;
  min-height: 100vh;
  background: #0d0d0c;
  color: #e9e6df;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}

/* ===== フィルムグレイン ===== */
.grain {
  position: fixed;
  inset: -100px;
  z-index: 1;
  pointer-events: none;
  opacity: 0.05;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* ===== ヘッダー ===== */
.page-header {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 34px 40px;
}
.header-title {
  font-family: 'Cinzel', 'Georgia', serif;
  font-size: 0.85rem;
  letter-spacing: 0.3em;
  color: #f0ede6;
  text-decoration: none;
  transition: opacity 0.4s ease;
}
.header-title:hover { opacity: 0.6; }
.header-right {
  display: flex;
  align-items: center;
  gap: 28px;
}
.header-link {
  font-size: 0.62rem;
  letter-spacing: 0.3em;
  color: #7d7a73;
  text-decoration: none;
  text-transform: uppercase;
  transition: color 0.4s ease;
}
.header-link:hover { color: #c9b492; }

/* ===== 本文 ===== */
.profile-main {
  position: relative;
  z-index: 2;
  max-width: 760px;
  margin: 0 auto;
  padding: 60px 24px 120px;
}

.section {
  margin-bottom: 110px;
  opacity: 0;
  animation: sectionIn 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.section:nth-child(2) { animation-delay: 0.25s; }
@keyframes sectionIn {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}

.section-index {
  font-size: 0.6rem;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #57544e;
  margin: 0 0 34px;
}

/* --- About --- */
.profile-heading {
  font-family: 'Cinzel', 'Georgia', serif;
  font-size: clamp(2.4rem, 6vw, 3.6rem);
  font-weight: 500;
  letter-spacing: 0.14em;
  line-height: 1.25;
  color: #f0ede6;
  margin: 0 0 14px;
  /* 辞書側の改行（\n）をそのまま反映させる */
  white-space: pre-line;
}
.profile-kana {
  font-size: 0.72rem;
  letter-spacing: 0.5em;
  color: #7d7a73;
  margin: 0 0 44px;
}
.profile-text p {
  font-size: 0.85rem;
  line-height: 2.2;
  letter-spacing: 0.06em;
  color: #b5b1a8;
  margin: 0 0 22px;
}
.profile-meta {
  display: grid;
  grid-template-columns: repeat(3, auto);
  justify-content: start;
  gap: 24px 56px;
  margin: 44px 0 0;
}
.profile-meta dt {
  font-size: 0.56rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #57544e;
  margin: 0 0 10px;
}
.profile-meta dd {
  font-size: 0.78rem;
  letter-spacing: 0.06em;
  color: #d9d6cf;
  margin: 0;
}

/* --- Activities --- */
.activity {
  display: flex;
  align-items: baseline;
  gap: 28px;
  padding: 34px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  text-decoration: none;
  color: inherit;
  transition: padding-left 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}
.activity:last-child { border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
.activity:hover { padding-left: 14px; }

.activity-no {
  font-family: 'Cinzel', 'Georgia', serif;
  font-size: 0.9rem;
  color: #57544e;
  flex-shrink: 0;
  width: 24px;
  transition: color 0.4s ease;
}
.activity-body { flex: 1; }
.activity-title {
  font-family: 'Cinzel', 'Georgia', serif;
  font-size: 1.05rem;
  font-weight: 500;
  letter-spacing: 0.18em;
  color: #f0ede6;
  margin: 0 0 12px;
  transition: color 0.4s ease;
}
.activity-desc {
  font-size: 0.78rem;
  line-height: 2;
  letter-spacing: 0.05em;
  color: #8a8781;
  margin: 0;
}
.activity-arrow {
  color: #57544e;
  font-size: 0.9rem;
  flex-shrink: 0;
  transition: color 0.4s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}
.activity:hover .activity-title,
.activity:hover .activity-no { color: #c9b492; }
.activity:hover .activity-arrow {
  color: #c9b492;
  transform: translateX(6px);
}

/* ===== フッター ===== */
.page-footer {
  position: relative;
  z-index: 2;
  padding: 0 40px 34px;
}
.page-footer p {
  font-size: 0.6rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #3f3d38;
  margin: 0;
}

/* ===== レスポンシブ ===== */
@media (max-width: 768px) {
  .page-header { padding: 24px 20px; }
  .header-right { gap: 16px; }
  .profile-main { padding: 40px 20px 90px; }
  .section { margin-bottom: 80px; }
  .profile-meta { grid-template-columns: repeat(2, auto); gap: 20px 40px; }
  .activity { gap: 18px; padding: 28px 0; }
  .page-footer { padding: 0 20px 24px; }
}

@media (prefers-reduced-motion: reduce) {
  .section { animation-duration: 0.01s; animation-delay: 0s; }
}
</style>
