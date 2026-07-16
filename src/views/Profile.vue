<template>
  <div class="profile-page">

    <!-- 質感レイヤー -->
    <div class="grain"></div>

    <!-- ヘッダー -->
    <header class="page-header">
      <router-link to="/" class="header-title">TENCHI SOTOZAKI</router-link>
      <router-link to="/works" class="header-link">WORKS →</router-link>
    </header>

    <main class="profile-main">

      <!-- ① 自己紹介 -->
      <section class="section">
        <p class="section-index">01 — About</p>
        <h1 class="profile-heading">TENCHI<br />SOTOZAKI</h1>
        <p class="profile-kana">外崎 天地</p>
        <div class="profile-text">
          <p>2002年生まれ、北海道函館市を拠点に活動する映像ディレクター / クリエイター。ミュージックビデオのディレクション・撮影・編集を軸に、Webデザイン、音楽制作まで領域を横断して手がける。</p>
          <p>企画から撮影、編集、仕上げまでを一人で完結できることを強みに、ジャンルの境界を引かず「作りたい画」をまっすぐ形にすることを大切にしている。</p>
        </div>
        <dl class="profile-meta">
          <div><dt>拠点</dt><dd>函館市 北海道</dd></div>
          <div><dt>生年</dt><dd>2002年</dd></div>
          <div><dt>Studio</dt><dd>KEST STUDIO</dd></div>
        </dl>
      </section>

      <!-- ② やっている活動 -->
      <section class="section">
        <p class="section-index">02 — Activities</p>

        <router-link to="/works?category=Movie" class="activity">
          <span class="activity-no">Ⅰ</span>
          <div class="activity-body">
            <h2 class="activity-title">FILM / MV DIRECTION</h2>
            <p class="activity-desc">ミュージックビデオを中心に、ディレクション・撮影・編集までワンストップで制作。アーティストの世界観を軸にした映像表現を追求している。</p>
          </div>
          <span class="activity-arrow">→</span>
        </router-link>

        <router-link to="/works?category=WebDesign" class="activity">
          <span class="activity-no">Ⅱ</span>
          <div class="activity-body">
            <h2 class="activity-title">WEB DESIGN</h2>
            <p class="activity-desc">UI/UXデザイン。函館市内の店舗を回遊させるデジタルスタンプラリー「Hako-Stamp」などを手がける。</p>
          </div>
          <span class="activity-arrow">→</span>
        </router-link>

        <router-link to="/works?category=CoverArt" class="activity">
          <span class="activity-no">Ⅲ</span>
          <div class="activity-body">
            <h2 class="activity-title">COVER ART</h2>
            <p class="activity-desc">音楽リリースのジャケットをはじめとするアートワークのデザイン。音の世界観をビジュアルに落とし込む。</p>
          </div>
          <span class="activity-arrow">→</span>
        </router-link>

        <router-link to="/works?category=Music" class="activity">
          <span class="activity-no">Ⅳ</span>
          <div class="activity-body">
            <h2 class="activity-title">MUSIC</h2>
            <p class="activity-desc">2019年よりShinkaiman名義でRapper / Beatmakerとして活動開始。AbemaTV「RAPSTAR 2024」SELECTION CYPHER選出を機にTenchiへ改名。Tenchi Sotozaki名義ではLofi beatsも制作している。</p>
          </div>
          <span class="activity-arrow">→</span>
        </router-link>
      </section>

    </main>

    <footer class="page-footer">
      <p>KEST STUDIO ©2026</p>
    </footer>

  </div>
</template>

<script setup>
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
