<template>
  <div class="portfolio-container">

    <!-- 左側：固定ナビゲーション（Sidebar） -->
    <aside class="sidebar">
      <router-link to="/" class="site-title-link">
        <h1 class="site-title">TENCHI<br />SOTOZAKI</h1>
      </router-link>
      <nav class="nav-menu">
        <ul>
          <li v-for="cat in categories" :key="cat">
            <button
              @click="setCategory(cat)"
              :class="{ active: currentCategory === cat }"
            >{{ cat }}</button>
          </li>
        </ul>
      </nav>
      <div class="footer-info">
        <p>KEST STUDIO</p>
        <p class="footer-copy">©2026</p>
      </div>
    </aside>

    <!-- Vimeoモーダル -->
    <transition name="modal">
      <div v-if="modalWork" class="modal-overlay" @click.self="modalWork = null">
        <button class="modal-close" @click="modalWork = null" aria-label="閉じる">×</button>
        <div class="modal-inner">
          <div class="modal-video">
            <iframe
              :src="modalSrc"
              frameborder="0"
              allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
              allowfullscreen
            ></iframe>
          </div>
          <div class="modal-info">
            <p class="modal-category">{{ modalWork.category }}</p>
            <h2>{{ modalWork.title }}</h2>
            <p class="modal-description">{{ modalWork.description }}</p>
          </div>
        </div>
      </div>
    </transition>

    <!-- 右側：作品ギャラリー（Main Content） -->
    <main class="gallery-wrapper">
      <transition-group name="fade" tag="div" class="works-grid">

        <!-- 作品アイテム -->
        <article
          v-for="(work, index) in filteredWorks"
          :key="work.id"
          class="work-item"
          @mouseenter="hoveredId = work.id"
          @mouseleave="hoveredId = null"
          @click="work.vimeoSrc ? modalWork = work : null"
        >
          <!-- サムネイル・動画・説明文を重ねるボックス -->
          <div class="image-box">

            <!-- 1. デフォルトの静止画サムネイル -->
            <img
              :src="work.image"
              :alt="work.title"
              loading="lazy"
              :class="{ 'is-hidden': hoveredId === work.id && work.videoSrc }"
            />

            <!-- 2. ホバー時に自動再生される動画（動画URLがある場合のみ） -->
            <video
              v-if="work.videoSrc && hoveredId === work.id"
              :src="work.videoSrc"
              autoplay loop muted playsinline
              class="hover-video"
            ></video>

            <!-- 3. ホバー時に浮かび上がる説明文（下からのグラデーション） -->
            <div class="hover-overlay" :class="{ 'is-active': hoveredId === work.id }">
              <p class="description">{{ work.description }}</p>
            </div>

            <!-- 4. 再生できる作品にはバッジ -->
            <span v-if="work.vimeoSrc" class="play-badge">▶</span>

          </div>

          <div class="work-caption">
            <div class="caption-left">
              <span class="work-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <h2 class="work-title">{{ work.title }}</h2>
            </div>
            <span class="work-category">{{ work.category }}</span>
          </div>
        </article>

      </transition-group>
    </main>

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const currentCategory = ref(route.query.category || 'All');
const hoveredId = ref(null);
const modalWork = ref(null);

const categories = ['All', 'Movie', 'Music', 'WebDesign'];

// 作品データ（動画URLと説明文を追加）
const works = ref([
  {
    id: 1,
    title: 'FEI THE ADEPT - WATTER FALL',
    category: 'Movie',
    image: 'https://vumbnail.com/1196325173.jpg',
    videoSrc: null,
    vimeoSrc: 'https://player.vimeo.com/video/1196325173?title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479',
    description: 'Director & Editor: Tenchi Sotozaki / Camera Assistant: Einosuke\nListen / Stream: https://linkco.re/CT9yVDcm'
  },
  {
    id: 2,
    title: 'Fei_ - LOVE MY SELF',
    category: 'Movie',
    image: 'https://vumbnail.com/1196324981.jpg',
    videoSrc: null,
    vimeoSrc: 'https://player.vimeo.com/video/1196324981?title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479',
    description: 'Directed by: Tenchi Sotozaki / Edit Assistant: Einosuke / Camera Assistant: Ryudai'
  },
  {
    id: 3,
    title: 'Hako-Stamp UI',
    category: 'WebDesign',
    image: 'https://picsum.photos/seed/3/800/600',
    videoSrc: null,
    vimeoSrc: null,
    description: 'UI/UX Design. 函館市内の店舗を回遊させるデジタルスタンプラリー。'
  },
  {
    id: 4,
    title: 'Night Walk',
    category: 'Movie',
    image: 'https://picsum.photos/seed/4/800/600',
    videoSrc: 'https://www.w3schools.com/html/mov_bbb.mp4',
    vimeoSrc: null,
    description: 'Sony FX30を使用し、低照度での美しいノイズ感と色彩を追求。'
  },
  {
    id: 5,
    title: 'SinotPizza Promo',
    category: 'Movie',
    image: 'https://picsum.photos/seed/5/800/600',
    videoSrc: 'https://www.w3schools.com/html/mov_bbb.mp4',
    vimeoSrc: null,
    description: 'SNS向けのショートプロモーション。シズル感とテンポを重視。'
  },
  {
    id: 6,
    title: 'Ambient Flow',
    category: 'Music',
    image: 'https://picsum.photos/seed/6/800/600',
    videoSrc: null,
    vimeoSrc: null,
    description: 'Logic Proで制作したアンビエントトラック。空間を彩る音。'
  },
]);

const setCategory = (category) => {
  currentCategory.value = category;
  hoveredId.value = null; // カテゴリ切り替え時にホバー状態をリセット
};

// モーダルを開いたら自動再生されるよう autoplay=1 を付与
const modalSrc = computed(() => {
  if (!modalWork.value?.vimeoSrc) return '';
  const src = modalWork.value.vimeoSrc;
  return src + (src.includes('?') ? '&' : '?') + 'autoplay=1';
});

const filteredWorks = computed(() => {
  if (currentCategory.value === 'All') return works.value;
  return works.value.filter(work => work.category === currentCategory.value);
});

// モーダル表示中は背景のスクロールをロック
watch(modalWork, (val) => {
  document.body.style.overflow = val ? 'hidden' : '';
});

// Escキーでモーダルを閉じる
const onKeydown = (e) => {
  if (e.key === 'Escape') modalWork.value = null;
};
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
  document.body.style.overflow = '';
});
</script>

<style scoped>
/* ===== ベース設定（シネマティック・ダークトーン）===== */
.portfolio-container {
  display: flex;
  min-height: 100vh;
  background-color: #0d0d0c;
  color: #e9e6df;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* ===== 左側：サイドバー ===== */
.sidebar {
  position: fixed;
  top: 0; left: 0;
  width: 260px;
  height: 100vh;
  padding: 56px 48px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  z-index: 20;
}
.site-title-link { text-decoration: none; color: inherit; }
.site-title {
  font-family: 'Cinzel', 'Georgia', serif;
  font-size: 1.15rem;
  font-weight: 500;
  letter-spacing: 0.22em;
  line-height: 1.7;
  color: #f0ede6;
  margin: 0 0 90px;
  transition: opacity 0.4s ease;
}
.site-title-link:hover .site-title { opacity: 0.6; }

.nav-menu ul { list-style: none; padding: 0; margin: 0; }
.nav-menu li { margin-bottom: 22px; }
.nav-menu button {
  position: relative;
  background: none;
  border: none;
  color: #7d7a73;
  font-family: inherit;
  font-size: 0.72rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  cursor: pointer;
  padding: 0 0 0 0;
  transition: color 0.4s ease, padding-left 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.nav-menu button::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 0;
  height: 1px;
  background: #c9b492;
  transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.nav-menu button:hover { color: #e9e6df; }
.nav-menu button.active {
  color: #f0ede6;
  padding-left: 26px;
}
.nav-menu button.active::before { width: 18px; }

.footer-info {
  margin-top: auto;
  font-size: 0.62rem;
  letter-spacing: 0.28em;
  color: #57544e;
  text-transform: uppercase;
}
.footer-info p { margin: 0 0 6px; }
.footer-copy { color: #3f3d38; }

/* ===== 右側：ギャラリー ===== */
.gallery-wrapper {
  flex: 1;
  margin-left: 260px;
  padding: 72px 64px 110px 0;
}

/* 大きく見せる2カラム */
.works-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 80px 48px;
}

.work-item {
  display: flex;
  flex-direction: column;
  cursor: pointer;
}

/* ===== 画像・動画・説明を重ねるボックス ===== */
.image-box {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  margin-bottom: 18px;
  background-color: #161614;
  overflow: hidden;
}

/* 静止画サムネイル：ホバーでゆっくり寄る */
.image-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: saturate(0.92);
  transition: opacity 0.4s ease,
              transform 1.4s cubic-bezier(0.22, 1, 0.36, 1),
              filter 0.6s ease;
}
.work-item:hover .image-box img {
  transform: scale(1.045);
  filter: saturate(1);
}

/* 動画再生時にサムネイルを隠す */
.image-box img.is-hidden {
  opacity: 0;
}

/* ホバー時の動画 */
.hover-video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ホバー時の説明文：下からのグラデーションで映画の字幕のように */
.hover-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(6, 6, 5, 0.88) 0%, rgba(6, 6, 5, 0.35) 45%, transparent 75%);
  color: #f0ede6;
  display: flex;
  align-items: flex-end;
  padding: 22px 24px;
  box-sizing: border-box;
  opacity: 0;
  transition: opacity 0.5s ease;
  z-index: 10;
}
.hover-overlay.is-active {
  opacity: 1;
}
.description {
  font-size: 0.78rem;
  font-weight: 300;
  line-height: 1.8;
  text-align: left;
  letter-spacing: 0.06em;
  margin: 0;
  color: #d9d6cf;
  white-space: pre-line;
  transform: translateY(8px);
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}
.hover-overlay.is-active .description { transform: translateY(0); }

/* 再生バッジ */
.play-badge {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 11;
  font-size: 0.5rem;
  color: rgba(240, 237, 230, 0.85);
  border: 1px solid rgba(240, 237, 230, 0.35);
  border-radius: 50%;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 2px;
  box-sizing: border-box;
  background: rgba(6, 6, 5, 0.35);
  backdrop-filter: blur(4px);
}

/* ===== キャプション ===== */
.work-caption {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.caption-left {
  display: flex;
  align-items: baseline;
  gap: 14px;
  min-width: 0;
}
.work-index {
  font-size: 0.62rem;
  letter-spacing: 0.15em;
  color: #57544e;
  flex-shrink: 0;
}
.work-title {
  font-size: 0.82rem;
  font-weight: 400;
  letter-spacing: 0.08em;
  margin: 0;
  color: #d9d6cf;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.4s ease;
}
.work-item:hover .work-title { color: #f5f2ea; }
.work-category {
  font-size: 0.6rem;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: #57544e;
  flex-shrink: 0;
}

/* ===== モーダル ===== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(6, 6, 5, 0.94);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  box-sizing: border-box;
}
.modal-inner {
  position: relative;
  width: 100%;
  max-width: 1060px;
}
.modal-close {
  position: fixed;
  top: 24px;
  right: 32px;
  background: none;
  border: none;
  color: #e9e6df;
  font-size: 2rem;
  font-weight: 200;
  cursor: pointer;
  line-height: 1;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), color 0.3s ease;
  z-index: 101;
}
.modal-close:hover {
  transform: rotate(90deg);
  color: #c9b492;
}
.modal-video {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.7);
}
.modal-video iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.modal-info {
  margin-top: 28px;
}
.modal-category {
  font-size: 0.6rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #7d7a73;
  margin: 0 0 10px;
}
.modal-info h2 {
  font-family: 'Cinzel', 'Georgia', serif;
  font-size: 1.35rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  margin: 0 0 12px;
  color: #f0ede6;
}
.modal-description {
  font-size: 0.78rem;
  color: #9a968e;
  margin: 0;
  white-space: pre-line;
  line-height: 1.8;
  letter-spacing: 0.04em;
}

/* モーダルの出入り */
.modal-enter-active { transition: opacity 0.5s ease; }
.modal-leave-active { transition: opacity 0.35s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-active .modal-inner { transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1); }
.modal-enter-from .modal-inner { transform: translateY(24px); }

/* ===== フィルター切替アニメーション ===== */
.fade-enter-active { transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1); }
.fade-leave-active { transition: opacity 0.4s ease, transform 0.4s ease; position: absolute; width: calc(50% - 24px); }
.fade-enter-from { opacity: 0; transform: translateY(20px); }
.fade-leave-to { opacity: 0; transform: translateY(8px); }
.fade-move { transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1); }

/* ===== レスポンシブ対応 ===== */
@media (max-width: 1100px) {
  .gallery-wrapper { padding-right: 48px; }
}
@media (max-width: 768px) {
  .portfolio-container { flex-direction: column; }
  .sidebar {
    position: relative;
    width: 100%;
    height: auto;
    padding: 40px 24px 20px;
  }
  .site-title { margin-bottom: 28px; }
  .site-title br { display: none; }
  .nav-menu ul { display: flex; gap: 20px; flex-wrap: wrap; }
  .nav-menu li { margin-bottom: 0; }
  .nav-menu button.active { padding-left: 0; }
  .nav-menu button.active::before { width: 0; }
  .nav-menu button.active::after {
    content: '';
    display: block;
    height: 1px;
    background: #c9b492;
    margin-top: 4px;
  }
  .footer-info { display: none; }
  .gallery-wrapper { margin-left: 0; padding: 28px 20px 80px; }
  .works-grid { grid-template-columns: 1fr; gap: 48px 20px; }
  .fade-leave-active { width: 100%; }
  .modal-close { top: 16px; right: 20px; }
}
</style>
