<template>
  <div class="portfolio-container">

    <!-- 左側：固定ナビゲーション（Sidebar） -->
    <aside class="sidebar">
      <router-link to="/" class="site-title-link">
        <h1 class="site-title">TENCHI<br />SOTOZAKI</h1>
      </router-link>
      <nav class="nav-menu">
        <ul>
          <li v-for="cat in categories" :key="cat.key">
            <button
              @click="setCategory(cat.key)"
              :class="{ active: currentCategory === cat.key }"
            >{{ catLabel(cat.key) }}</button>
          </li>
        </ul>
      </nav>
      <div class="sidebar-lang">
        <LangSwitch />
      </div>
      <div class="footer-info">
        <p>{{ t('common.studio') }}</p>
        <p class="footer-copy">{{ t('common.copyright') }}</p>
      </div>
    </aside>

    <!-- Vimeoモーダル -->
    <transition name="modal">
      <div v-if="modalWork" class="modal-overlay" @click.self="modalWork = null">
        <button class="modal-close" @click="modalWork = null" :aria-label="t('common.close')">×</button>
        <div class="modal-inner" :class="{ 'is-music': !modalWork.vimeoSrc && !modalWork.youtubeSrc && modalWork.embedSrc }">

          <!-- Movie: Vimeo / YouTube プレイヤー -->
          <div v-if="modalWork.vimeoSrc || modalWork.youtubeSrc" class="modal-video">
            <iframe
              :src="modalSrc"
              frameborder="0"
              allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
              allowfullscreen
            ></iframe>
          </div>

          <!-- Music: linkco.re埋め込みプレイヤー -->
          <div v-else-if="modalWork.embedSrc" class="modal-embed">
            <iframe
              :src="modalWork.embedSrc"
              frameborder="0"
            ></iframe>
          </div>

          <!-- Cover art: 拡大表示（ライトボックス） -->
          <div v-else-if="modalWork.category === 'CoverArt'" class="modal-artwork">
            <img :src="modalWork.image" :alt="modalWork.title" />
          </div>

          <div class="modal-info">
            <p class="modal-category">{{ catLabel(modalWork.category) }}</p>
            <h2>{{ modalWork.title }}</h2>
            <p class="modal-description">{{ tv(modalWork.description) }}</p>
            <a
              v-if="modalWork.linkUrl"
              :href="modalWork.linkUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="modal-link"
            >{{ modalWork.youtubeSrc ? t('works.watchOnYoutube') : t('works.listenStream') }}</a>
          </div>
        </div>
      </div>
    </transition>

    <!-- 右側：作品ギャラリー（Main Content） -->
    <main class="gallery-wrapper">

      <!-- Musicカテゴリのアーティストプロフィール -->
      <section v-if="currentCategory === 'Music'" class="music-profile">
        <p class="profile-role">{{ t('works.artist.role') }}</p>
        <h2 class="profile-name">{{ t('works.artist.name') }}</h2>
        <p class="profile-bio">{{ t('works.artist.bio') }}</p>
        <dl class="profile-meta">
          <div><dt>{{ t('works.artist.metaAreaLabel') }}</dt><dd>{{ t('works.artist.metaAreaValue') }}</dd></div>
          <div><dt>{{ t('works.artist.metaOriginLabel') }}</dt><dd>{{ t('works.artist.metaOriginValue') }}</dd></div>
          <div><dt>{{ t('works.artist.metaBirthLabel') }}</dt><dd>{{ t('works.artist.metaBirthValue') }}</dd></div>
          <div><dt>{{ t('works.artist.metaSinceLabel') }}</dt><dd>{{ t('works.artist.metaSinceValue') }}</dd></div>
        </dl>
      </section>

      <transition-group name="fade" tag="div" class="works-grid">

        <!-- 作品アイテム -->
        <article
          v-for="(work, index) in filteredWorks"
          :key="work.id"
          class="work-item"
          @mouseenter="hoveredId = work.id"
          @mouseleave="hoveredId = null"
          @click="openWork(work)"
        >
          <!-- サムネイル・動画・説明文を重ねるボックス（Cover artは1:1表示） -->
          <div class="image-box" :class="{ 'is-square': work.category === 'CoverArt' }">

            <!-- 1. デフォルトの静止画サムネイル -->
            <img
              :src="work.image"
              :alt="work.title"
              loading="lazy"
              @error="onThumbError"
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
              <p class="description">{{ tv(work.description) }}</p>
            </div>

            <!-- 4. 再生できる作品・外部リンク作品にはバッジ -->
            <span v-if="work.vimeoSrc || work.youtubeSrc || work.embedSrc" class="play-badge">▶</span>
            <span v-else-if="work.linkUrl" class="play-badge link-badge">↗</span>

          </div>

          <div class="work-caption">
            <div class="caption-left">
              <span class="work-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <h2 class="work-title">{{ work.title }}</h2>
            </div>
            <span class="work-category">{{ catLabel(work.category) }}</span>
          </div>
        </article>

      </transition-group>

      <!-- 作品がまだないカテゴリ -->
      <p v-if="filteredWorks.length === 0" class="empty-state">{{ t('works.empty') }}</p>
    </main>

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute } from 'vue-router';
import { t, tv } from '../i18n';
import LangSwitch from '../components/LangSwitch.vue';

const route = useRoute();

// 表示名は src/locales.js の works.categories から引きます
const categories = [
  { key: 'All' },
  { key: 'Movie' },
  { key: 'Live' },
  { key: 'Music' },
  { key: 'CoverArt' },
];

// 廃止したカテゴリ（旧 WebDesign など）のURLで来ても空振りしないよう All に寄せる
const validCategory = (key) => (categories.some((c) => c.key === key) ? key : 'All');

const currentCategory = ref(validCategory(route.query.category));
const hoveredId = ref(null);
const modalWork = ref(null);

// カテゴリキー → 表示名（辞書から引く）
const catLabel = (key) => t('works.categories.' + key);

// 作品データ（動画URLと説明文を追加）
const works = ref([
  {
    id: 23,
    title: 'HellsOva - EE!!',
    category: 'Movie',
    image: 'https://i.ytimg.com/vi/Q8LcUWSqRi0/maxresdefault.jpg',
    videoSrc: null,
    vimeoSrc: null,
    youtubeSrc: 'https://www.youtube.com/embed/Q8LcUWSqRi0?rel=0&modestbranding=1&playsinline=1',
    linkUrl: 'https://youtu.be/Q8LcUWSqRi0',
    description: 'Director & Editor: Tenchi Sotozaki / Camera Assistant: Einosuke'
  },
  {
    id: 22,
    title: 'REGALDNAGARE - Hero\'s Sword',
    category: 'Movie',
    image: 'https://i.ytimg.com/vi/j2_mkYoZPb8/maxresdefault.jpg',
    videoSrc: null,
    vimeoSrc: null,
    youtubeSrc: 'https://www.youtube.com/embed/j2_mkYoZPb8?rel=0&modestbranding=1&playsinline=1',
    linkUrl: 'https://youtu.be/j2_mkYoZPb8',
    description: 'Director & Editor: Tenchi Sotozaki\nListen / Stream: https://linkco.re/yUTnCnE5'
  },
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
    description: 'Director & Editor: Tenchi Sotozaki / Edit Assistant: Einosuke / Camera Assistant: Ryudai'
  },
  {
    id: 3,
    title: 'Fei_ - アイデンティティクライシス',
    category: 'Movie',
    image: 'https://i.ytimg.com/vi/Wg6fRlkVMqE/maxresdefault.jpg',
    videoSrc: null,
    vimeoSrc: null,
    youtubeSrc: 'https://www.youtube.com/embed/Wg6fRlkVMqE?rel=0&modestbranding=1&playsinline=1',
    linkUrl: 'https://youtu.be/Wg6fRlkVMqE',
    description: 'Director & Editor: Tenchi Sotozaki / Camera Assistant: Einosuke'
  },
  {
    id: 4,
    title: 'Young S4vage - sunroof feat. Shiho & C-mellow',
    category: 'Movie',
    image: 'https://i.ytimg.com/vi/4JeNmpP6uWA/maxresdefault.jpg',
    videoSrc: null,
    vimeoSrc: null,
    youtubeSrc: 'https://www.youtube.com/embed/4JeNmpP6uWA?rel=0&modestbranding=1&playsinline=1',
    linkUrl: 'https://youtu.be/4JeNmpP6uWA',
    description: 'Director & Editor: Einosuke & Tenchi Sotozaki\nListen / Stream: https://linkco.re/R1ashR0y?lang=ja'
  },
  {
    id: 19,
    title: 'Sato Yagami - Goin\' Harder',
    category: 'Movie',
    image: 'https://i.ytimg.com/vi/hzZbQwQEOpI/maxresdefault.jpg',
    videoSrc: null,
    vimeoSrc: null,
    youtubeSrc: 'https://www.youtube.com/embed/hzZbQwQEOpI?rel=0&modestbranding=1&playsinline=1',
    linkUrl: 'https://youtu.be/hzZbQwQEOpI',
    description: 'Director & Editor: Einosuke & Tenchi Sotozaki'
  },
  {
    id: 20,
    title: 'Killer - テキパキ',
    category: 'Movie',
    image: 'https://vumbnail.com/1236994869.jpg',
    videoSrc: null,
    vimeoSrc: 'https://player.vimeo.com/video/1236994869?title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479',
    description: 'Director & Editor: Tenchi Sotozaki / Camera Assistant: Einosuke'
  },
  {
    id: 21,
    title: 'Floating Dance Floor @ BLUE BAR 9.11',
    category: 'Live',
    image: 'https://vumbnail.com/1236991772.jpg',
    videoSrc: null,
    vimeoSrc: 'https://player.vimeo.com/video/1236991772?title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479',
    description: 'Edited by Tenchi Sotozaki / with FELINE & MITAYO'
  },
  // {
  //   id: 5,
  //   title: 'そらたかく',
  //   category: 'Movie',
  //   image: 'https://i.ytimg.com/vi/tYqcskIdluk/maxresdefault.jpg',
  //   videoSrc: null,
  //   vimeoSrc: null,
  //   youtubeSrc: 'https://www.youtube.com/embed/tYqcskIdluk?rel=0&modestbranding=1&playsinline=1',
  //   linkUrl: 'https://youtu.be/tYqcskIdluk',
  //   description: 'Director & Editor: Tenchi Sotozaki / Camera Assistant: Einosuke'
  // },
  {
    id: 8,
    title: 'Tenchi - 『Negative mind』',
    category: 'Music',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1616630/itd1616630.png',
    videoSrc: null,
    vimeoSrc: null,
    embedSrc: 'https://linkco.re/embed/7ESvxD35',
    linkUrl: 'https://linkco.re/7ESvxD35',
    description: 'Single (2026)'
  },
  {
    id: 6,
    title: 'Tenchi Sotozaki - 『Cozy』',
    category: 'Music',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1590997/itd1590997.png',
    videoSrc: null,
    vimeoSrc: null,
    embedSrc: 'https://linkco.re/embed/gUPHZVns',
    linkUrl: 'https://linkco.re/gUPHZVns',
    description: {
      ja: 'Lofi Beat EP — 5 Songs\nピースフルな気持ちで作った曲を集めました。夕日を眺めながら聞けば最高かなと！',
      en: 'Lofi Beat EP — 5 Songs\nA set of tracks made in a peaceful frame of mind. Best played while watching the sun go down.'
    }
  },
  {
    id: 9,
    title: 'Tenchi - 『Just another day kara』',
    category: 'Music',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1372908/itd1372908.png',
    videoSrc: null,
    vimeoSrc: null,
    embedSrc: 'https://linkco.re/embed/RuyssYCb',
    linkUrl: 'https://linkco.re/RuyssYCb',
    description: 'Single (2025)'
  },
  {
    id: 10,
    title: 'Tenchi - 『Born to die』',
    category: 'Music',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1310302/itd1310302.png',
    videoSrc: null,
    vimeoSrc: null,
    embedSrc: 'https://linkco.re/embed/nA8rbuyq',
    linkUrl: 'https://linkco.re/nA8rbuyq',
    description: 'Single (2025)'
  },
  {
    id: 11,
    title: 'Tenchi - 『KEEP ON MOVE』',
    category: 'Music',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1266064/itd1266064.png',
    videoSrc: null,
    vimeoSrc: null,
    embedSrc: 'https://linkco.re/embed/QZF31BnS',
    linkUrl: 'https://linkco.re/QZF31BnS',
    description: 'Single (2024)'
  },
  {
    id: 7,
    title: 'Tenchi - 『I\'m back』',
    category: 'Music',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1170660/itd1170660.jpg',
    videoSrc: null,
    vimeoSrc: null,
    embedSrc: 'https://linkco.re/embed/QqF7zHYs',
    linkUrl: 'https://linkco.re/QqF7zHYs',
    description: 'Album (2024) — 5 Songs'
  },
  // --- Cover art作品はこの形式で追加（imageに画像パス、クリックで拡大表示されます） ---
  {
    id: 12,
    title: 'Life is vacation - Fei_, Tenchi, Haluya shun',
    category: 'CoverArt',
    image: '/coverart/life-is-vacation.jpg',
    videoSrc: null,
    vimeoSrc: null,
    description: 'Artwork: Tenchi Sotozaki / 2024'
  },
  {
    id: 13,
    title: 'Tenchi - 『Negative mind』',
    category: 'CoverArt',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1616630/itd1616630.png',
    videoSrc: null,
    vimeoSrc: null,
    description: 'Artwork: Tenchi Sotozaki / 2026'
  },
  {
    id: 14,
    title: 'Tenchi - 『Just another day kara』',
    category: 'CoverArt',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1372908/itd1372908.png',
    videoSrc: null,
    vimeoSrc: null,
    description: 'Artwork: Tenchi Sotozaki / 2025'
  },
  {
    id: 15,
    title: 'Tenchi - 『Born to die』',
    category: 'CoverArt',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1310302/itd1310302.png',
    videoSrc: null,
    vimeoSrc: null,
    description: 'Artwork: Tenchi Sotozaki / 2025'
  },
  {
    id: 16,
    title: 'Tenchi - 『KEEP ON MOVE』',
    category: 'CoverArt',
    image: 'https://www.tunecore.co.jp/s3pna/tcj-image-production/u120081/r1266064/itd1266064.png',
    videoSrc: null,
    vimeoSrc: null,
    description: 'Artwork: Tenchi & Tenchi Sotozaki / 2024'
  },
  {
    id: 17,
    title: 'Fei_ - 『Sky Walker (feat. timmy dio & KOHSHINOMIYA)』',
    category: 'CoverArt',
    image: '/coverart/sky-walker.jpg',
    videoSrc: null,
    vimeoSrc: null,
    description: 'Artwork: Tenchi Sotozaki / 2024'
  },
  {
    id: 18,
    title: 'Lisky Arts - 『Not Afraid』',
    category: 'CoverArt',
    image: '/coverart/not-afraid.jpg',
    videoSrc: null,
    vimeoSrc: null,
    description: 'Artwork: Tenchi Sotozaki / 2025'
  },
]);

// YouTubeは動画によっては maxresdefault.jpg が存在しないので hqdefault.jpg に逃がす
// （hqdefault は4:3だが object-fit:cover でちょうど上下の黒帯が切り落とされる）
const onThumbError = (e) => {
  const img = e.target;
  if (img.src.includes('/maxresdefault.jpg')) {
    img.src = img.src.replace('/maxresdefault.jpg', '/hqdefault.jpg');
  }
};

// クリック時の挙動: Vimeo/埋め込みプレイヤー/Cover artはモーダル、外部リンクのみなら新規タブ
const openWork = (work) => {
  if (work.vimeoSrc || work.youtubeSrc || work.embedSrc || work.category === 'CoverArt') {
    modalWork.value = work;
  } else if (work.linkUrl) {
    window.open(work.linkUrl, '_blank', 'noopener');
  }
};

const setCategory = (category) => {
  currentCategory.value = category;
  hoveredId.value = null; // カテゴリ切り替え時にホバー状態をリセット
};

// モーダルを開いたら自動再生されるよう autoplay=1 を付与
const modalSrc = computed(() => {
  const src = modalWork.value?.vimeoSrc || modalWork.value?.youtubeSrc;
  if (!src) return '';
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

.sidebar-lang {
  margin-top: auto;
  padding-top: 28px;
}
.footer-info {
  margin-top: 20px;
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

/* ===== Musicプロフィール ===== */
.music-profile {
  max-width: 720px;
  margin-bottom: 80px;
  padding-bottom: 56px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.profile-role {
  font-size: 0.6rem;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #7d7a73;
  margin: 0 0 14px;
}
.profile-name {
  font-family: 'Cinzel', 'Georgia', serif;
  font-size: 2.1rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  color: #f0ede6;
  margin: 0 0 26px;
  line-height: 1;
}
.profile-bio {
  font-size: 0.82rem;
  line-height: 2.1;
  letter-spacing: 0.05em;
  color: #b5b1a8;
  margin: 0 0 36px;
}
.profile-meta {
  display: grid;
  grid-template-columns: repeat(4, auto);
  justify-content: start;
  gap: 24px 56px;
  margin: 0;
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
/* Cover artは正方形で見せる */
.image-box.is-square {
  aspect-ratio: 1 / 1;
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
.link-badge {
  font-size: 0.85rem;
  padding-left: 0;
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
.modal-link {
  display: inline-block;
  margin-top: 22px;
  font-size: 0.62rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #c9b492;
  text-decoration: none;
  border: 1px solid rgba(201, 180, 146, 0.4);
  padding: 12px 22px;
  transition: background 0.4s ease, color 0.4s ease, border-color 0.4s ease;
}
.modal-link:hover {
  background: #c9b492;
  border-color: #c9b492;
  color: #0d0d0c;
}

/* ===== Musicモーダル（縦型プレイヤー + 情報の2カラム）===== */
.modal-inner.is-music {
  display: flex;
  gap: 48px;
  align-items: flex-start;
  max-width: 860px;
}
.modal-embed {
  flex: 0 0 340px;
  height: 600px;
  background: #000;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.7);
}
.modal-embed iframe {
  width: 100%;
  height: 100%;
  display: block;
}
.modal-inner.is-music .modal-info {
  margin-top: 8px;
  flex: 1;
}

/* ===== Cover artライトボックス ===== */
.modal-artwork {
  display: flex;
  justify-content: center;
}
.modal-artwork img {
  max-width: 100%;
  max-height: 72vh;
  display: block;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.7);
}

/* ===== 空カテゴリ ===== */
.empty-state {
  font-family: 'Cinzel', 'Georgia', serif;
  font-size: 0.85rem;
  letter-spacing: 0.4em;
  color: #57544e;
  margin: 40px 0 0;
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
  .sidebar-lang {
    position: absolute;
    top: 40px;
    right: 24px;
    margin-top: 0;
    padding-top: 0;
  }
  .music-profile { margin-bottom: 48px; padding-bottom: 36px; }
  .profile-name { font-size: 1.5rem; }
  .profile-meta { grid-template-columns: repeat(2, auto); gap: 20px 40px; }
  .modal-overlay { overflow-y: auto; align-items: flex-start; }
  .modal-inner.is-music { flex-direction: column; gap: 28px; margin-top: 40px; }
  .modal-embed { flex: none; width: 100%; max-width: 340px; height: 560px; margin: 0 auto; }
  .gallery-wrapper { margin-left: 0; padding: 28px 20px 80px; }
  .works-grid { grid-template-columns: 1fr; gap: 48px 20px; }
  .fade-leave-active { width: 100%; }
  .modal-close { top: 16px; right: 20px; }
}
</style>
