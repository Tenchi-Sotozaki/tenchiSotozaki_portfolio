<template>
  <div class="landing-container">
    <!-- Vimeo背景映像（background=1でコントロール非表示・ループ再生） -->
    <div class="bg-video-wrap">
      <iframe
        class="bg-video"
        src="https://player.vimeo.com/video/1196324981?background=1&autoplay=1&loop=1&muted=1&autopause=0&app_id=58479"
        frameborder="0"
        allow="autoplay; fullscreen"
        title="Background video"
      ></iframe>
    </div>

    <!-- シネマティックな質感レイヤー -->
    <div class="vignette"></div>
    <div class="grain"></div>

    <div class="grid-overlay">
      <div class="v-line" style="left: 25%"></div>
      <div class="v-line" style="left: 50%"></div>
      <div class="v-line" style="left: 75%"></div>
      <div class="h-line" style="top: 33%"></div>
      <div class="h-line" style="top: 66%"></div>
    </div>

    <!-- レターボックス（開幕の幕） -->
    <div class="letterbox letterbox-top"></div>
    <div class="letterbox letterbox-bottom"></div>

    <!-- フレームラベル（四隅の署名） -->
    <div class="frame-label frame-tl">TENCHI&nbsp;SOTOZAKI</div>
    <div class="frame-label frame-bl">FILM&nbsp;/&nbsp;DESIGN&nbsp;—&nbsp;PORTFOLIO</div>
    <div class="frame-label frame-br">KEST&nbsp;STUDIO&nbsp;©2026</div>

    <!-- 言語切り替え（右上）: frame-label は pointer-events:none なので別クラスにしています -->
    <div class="lang-corner">
      <LangSwitch />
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
import LangSwitch from '../components/LangSwitch.vue';

const linkDefs = [
  { name: 'MV',         path: '/works?category=Movie' },
  { name: 'INSTAGRAM',  path: 'https://www.instagram.com/tenchisotozaki', external: true },
  { name: 'COVER ART',  path: '/works?category=CoverArt' },
  { name: 'MUSIC',      path: '/works?category=Music' },
  { name: 'PROFILE',    path: '/profile' },
];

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

  // フォントサイズ80px想定で文字幅を推定（Cinzelの大文字は幅広なので 文字数 × 約0.8em）
  const FONT_PX = Math.min(80, vw * 0.065);
  const charW   = FONT_PX * 0.8;
  const lineH   = FONT_PX * 1.1;

  links.value = linkDefs.map((def, i) => {
    const wPx  = def.name.length * charW;
    const wVw_ = (wPx / vw) * 100;
    const hVh_ = (lineH / vh) * 100;
    const { top, left, rect } = placeLinkNoOverlap(placed, wVw_, hVh_);
    placed.push(rect);
    // レターボックスが開き切ってから順に浮かび上がる
    return { ...def, top, left, delay: 1.0 + i * 0.18, rotate: (Math.random() * 360 - 180).toFixed(1) };
  });
});
</script>

<style scoped>
.landing-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  background: #0a0a09;
  overflow: hidden;
}

/* ===== 背景映像：Vimeoをフルスクリーンcover配置＋ケンバーンズ ===== */
.bg-video-wrap {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none; /* クリックはナビに通す */
  animation: kenburns 42s ease-in-out infinite alternate;
  will-change: transform;
}
.bg-video {
  position: absolute;
  top: 50%;
  left: 50%;
  /* 16:9のiframeを画面いっぱいにcoverさせる */
  width: 100vw;
  height: 56.25vw;
  min-height: 100vh;
  min-width: 177.78vh;
  transform: translate(-50%, -50%);
  border: 0;
  opacity: 0.45;
  filter: saturate(0.85) contrast(1.06);
}
@keyframes kenburns {
  from { transform: scale(1); }
  to   { transform: scale(1.12); }
}

/* ===== ビネット（周辺減光）===== */
.vignette {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    radial-gradient(ellipse at center, transparent 40%, rgba(4, 4, 3, 0.62) 100%),
    linear-gradient(to top, rgba(4, 4, 3, 0.45), transparent 30%);
}

/* ===== フィルムグレイン ===== */
.grain {
  position: absolute;
  inset: -100px;
  z-index: 2;
  pointer-events: none;
  opacity: 0.06;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E");
  animation: grainShift 0.9s steps(6) infinite;
}
@keyframes grainShift {
  0%   { transform: translate(0, 0); }
  20%  { transform: translate(-30px, 20px); }
  40%  { transform: translate(20px, -35px); }
  60%  { transform: translate(-25px, -15px); }
  80%  { transform: translate(35px, 25px); }
  100% { transform: translate(0, 0); }
}

/* ===== レターボックス（開幕演出）===== */
.letterbox {
  position: absolute;
  left: 0;
  right: 0;
  height: 50.5vh;
  background: #050504;
  z-index: 6;
  pointer-events: none;
}
.letterbox-top    { top: 0;    transform-origin: top;    animation: curtainOpen 1.4s cubic-bezier(0.76, 0, 0.24, 1) 0.2s forwards; }
.letterbox-bottom { bottom: 0; transform-origin: bottom; animation: curtainOpen 1.4s cubic-bezier(0.76, 0, 0.24, 1) 0.2s forwards; }
@keyframes curtainOpen {
  to { transform: scaleY(0); }
}

/* ===== フレームラベル ===== */
.frame-label {
  position: absolute;
  z-index: 5;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  font-size: 0.68rem;
  font-weight: 400;
  letter-spacing: 0.35em;
  color: rgba(245, 242, 234, 0.6);
  text-transform: uppercase;
  opacity: 0;
  animation: labelIn 1.2s ease 1.6s forwards;
  pointer-events: none;
}
.frame-tl { top: 30px;    left: 34px; }
.lang-corner {
  position: absolute;
  top: 26px;
  right: 34px;
  z-index: 7;              /* レターボックス(6)より前面 */
  opacity: 0;
  animation: labelIn 1.2s ease 1.6s forwards;
}
.frame-bl { bottom: 28px; left: 34px; }
.frame-br { bottom: 28px; right: 34px; letter-spacing: 0.25em; }
@keyframes labelIn {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ===== ナビゲーション ===== */
.nav-links {
  position: absolute;
  inset: 0;
  z-index: 3;
}

.nav-item {
  position: absolute;
  color: #f5f2ea;
  font-family: 'Cinzel', 'Georgia', 'Times New Roman', serif;
  font-weight: 500;
  font-size: min(80px, 6.5vw);
  letter-spacing: 0.02em;
  text-decoration: none;
  line-height: 1;
  opacity: 0;
  animation: fadeInUp 1.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  transition: color 0.5s cubic-bezier(0.22, 1, 0.36, 1),
              letter-spacing 0.5s cubic-bezier(0.22, 1, 0.36, 1),
              text-shadow 0.5s ease;
  text-shadow: 0 2px 30px rgba(0, 0, 0, 0.6);
}
.nav-item:hover {
  color: #c9b492;
  letter-spacing: 0.06em;
  text-shadow: 0 0 40px rgba(201, 180, 146, 0.35);
}

@keyframes fadeInUp {
  from { opacity: 0; filter: blur(10px); transform: rotate(var(--r, 0deg)) translateY(20px); }
  to   { opacity: 1; filter: blur(0);    transform: rotate(var(--r, 0deg)) translateY(0); }
}

/* ===== グリッド線（開幕に合わせて描画）===== */
.grid-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
}
.v-line {
  position: absolute; top: 0; bottom: 0; width: 1px;
  background: rgba(255, 255, 255, 0.08);
  transform: scaleY(0);
  transform-origin: top;
  animation: drawV 1.6s cubic-bezier(0.76, 0, 0.24, 1) 0.8s forwards;
}
.h-line {
  position: absolute; left: 0; right: 0; height: 1px;
  background: rgba(255, 255, 255, 0.08);
  transform: scaleX(0);
  transform-origin: left;
  animation: drawH 1.6s cubic-bezier(0.76, 0, 0.24, 1) 1.0s forwards;
}
@keyframes drawV { to { transform: scaleY(1); } }
@keyframes drawH { to { transform: scaleX(1); } }

@media (max-width: 768px) {
  /* font-sizeはJSの配置計算と同じ min(80px, 6.5vw) のままにして重なりを防ぐ */
  .frame-label { font-size: 0.55rem; letter-spacing: 0.25em; }
  .frame-tl { top: 22px; left: 20px; }
  .frame-bl { bottom: 20px; left: 20px; }
  .frame-br { bottom: 20px; right: 20px; }
  .lang-corner { top: 18px; right: 20px; }
}

/* モーション控えめ設定への配慮 */
@media (prefers-reduced-motion: reduce) {
  .bg-video-wrap, .grain { animation: none; }
  .letterbox { display: none; }
  .nav-item, .frame-label, .lang-corner, .v-line, .h-line {
    animation-duration: 0.01s;
    animation-delay: 0s;
  }
}
</style>
