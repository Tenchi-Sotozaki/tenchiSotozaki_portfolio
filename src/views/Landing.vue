<template>
  <div class="landing-container">
    <video class="bg-video" autoplay loop muted playsinline>
      <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4" />
    </video>

    <div class="grid-overlay">
      <div class="v-line" style="left: 25%"></div>
      <div class="v-line" style="left: 50%"></div>
      <div class="v-line" style="left: 75%"></div>
      <div class="h-line" style="top: 33%"></div>
      <div class="h-line" style="top: 66%"></div>
    </div>

    <nav class="nav-links">
      <template v-for="(link, index) in links" :key="'nav-'+index">
        <a
          v-if="link.external"
          :href="link.path"
          target="_blank"
          rel="noopener noreferrer"
          class="nav-item"
          :style="{ top: link.top + '%', left: link.left + '%', animationDelay: link.delay + 's', '--r': link.rotate + 'deg' }"
        >{{ link.name }}</a>
        <router-link
          v-else
          :to="link.path"
          class="nav-item"
          :style="{ top: link.top + '%', left: link.left + '%', animationDelay: link.delay + 's', '--r': link.rotate + 'deg' }"
        >{{ link.name }}</router-link>
      </template>
    </nav>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const linkDefs = [
  { name: 'MV',         path: '/works?category=Movie' },
  { name: 'INSTAGRAM',  path: 'https://www.instagram.com/tenchisotozaki', external: true },
  { name: 'WEB DESIGN', path: '/works?category=WebDesign' },
  { name: 'PROFILE',    path: '/profile' },
];

const imageDefs = [];

const links  = ref([]);

// 2矩形が重なっているか（vw/vh単位）
const overlaps = (a, b) =>
  a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

// 衝突しない座標を最大tryLimit回試行して返す
const placeLinkNoOverlap = (placed, wVw, hVh, margin = 2) => {
  const maxLeft = 100 - wVw - 2;
  const maxTop  = 100 - hVh - 2;
  for (let i = 0; i < 200; i++) {
    const l = Math.random() * maxLeft;
    const t = Math.random() * maxTop;
    const rect = { l: l - margin, r: l + wVw + margin, t: t - margin, b: t + hVh + margin };
    if (!placed.some(p => overlaps(p, rect)))
      return { top: t, left: l, rect };
  }
  // フォールバック：最終試行値をそのまま返す
  const l = Math.random() * maxLeft;
  const t = Math.random() * maxTop;
  return { top: t, left: l, rect: { l, r: l + wVw, t, b: t + hVh } };
};

onMounted(() => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const placed = [];

  // フォントサイズ80px想定で文字幅を推定（文字数 × 約0.65em）
  const FONT_PX = Math.min(80, vw * 0.065);
  const charW   = FONT_PX * 0.65;
  const lineH   = FONT_PX * 1.1;

  links.value = linkDefs.map((def, i) => {
    const wPx  = def.name.length * charW;
    const wVw_ = (wPx / vw) * 100;
    const hVh_ = (lineH / vh) * 100;
    const { top, left, rect } = placeLinkNoOverlap(placed, wVw_, hVh_);
    placed.push(rect);
    return { ...def, top, left, delay: i * 0.15, rotate: (Math.random() * 360 - 180).toFixed(1) };
  });
});
</script>

<style scoped>
.landing-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  background: #000;
  overflow: hidden;
}

.bg-video {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.4; /* 画像を際立たせるため少し暗く */
}

/* 画像レイヤー */
.image-layer {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none; /* クリックを邪魔しない */
}
.gallery-image {
  position: absolute;
  object-fit: cover;
  border: 4px solid #fff;
  box-shadow: 0 10px 20px rgba(0,0,0,0.5);
  opacity: 0;
  animation: fadeInUp 0.6s ease forwards;
}

.nav-item {
  position: absolute;
  color: #fff;
  font-family: 'Georgia', 'Times New Roman', serif;
  font-weight: 400;
  font-size: 3.33rem;
  text-decoration: none;
  line-height: 1;
  opacity: 0;
  animation: fadeInUp 0.6s ease forwards;
  transition: color 0.3s ease;
}
.nav-item:hover {
  color: #ff3e00;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: rotate(var(--r, 0deg)) translateY(12px); }
  to   { opacity: 1; transform: rotate(var(--r, 0deg)) translateY(0); }
}
.grid-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
}
.v-line { position: absolute; top: 0; bottom: 0; width: 1px; background: rgba(255,255,255,0.15); }
.h-line { position: absolute; left: 0; right: 0; height: 1px; background: rgba(255,255,255,0.15); }

/* ナビゲーション */
.nav-links {
  position: absolute;
  inset: 0;
  z-index: 3;
}

@media (max-width: 768px) {
  .nav-item { font-size: 1.67rem; }
}
</style>