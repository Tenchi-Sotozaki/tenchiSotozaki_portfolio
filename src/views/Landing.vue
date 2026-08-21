<template>
  <div class="landing-container" :class="{ 'is-ja': locale === 'ja' }">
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

    <!-- コーナーヒット時の閃光 -->
    <div class="corner-flash" :class="{ 'is-on': flashing }"></div>

    <!-- フレームラベル（四隅の署名） -->
    <div class="frame-label frame-tl">TENCHI&nbsp;SOTOZAKI</div>
    <div class="frame-label frame-bl">FILM&nbsp;/&nbsp;DESIGN&nbsp;—&nbsp;PORTFOLIO</div>
    <div class="frame-label frame-br">KEST&nbsp;STUDIO&nbsp;©2026</div>

    <!-- 言語切り替え（右上）: frame-label は pointer-events:none なので別クラスにしています -->
    <div class="lang-corner">
      <LangSwitch />
    </div>

    <!-- コーナーヒットのカウンター（1回以上当たってから出現） -->
    <transition name="counter">
      <div v-if="cornerHits > 0" class="corner-counter">
        {{ t('landing.corner') }}&nbsp;&nbsp;{{ String(cornerHits).padStart(2, '0') }}
      </div>
    </transition>

    <!-- 漂うナビゲーション -->
    <nav class="nav-links" ref="stageEl">
      <template v-for="(link, index) in links" :key="link.key">
        <a
          v-if="link.external"
          :ref="(el) => setItemEl(index, el)"
          :href="link.path"
          target="_blank"
          rel="noopener noreferrer"
          class="nav-item"
          :style="{ animationDelay: (1.0 + index * 0.18) + 's' }"
          @mouseenter="hold(index, true)"
          @mouseleave="hold(index, false)"
        >{{ t(link.labelKey) }}</a>
        <router-link
          v-else
          :ref="(el) => setItemEl(index, el)"
          :to="link.path"
          class="nav-item"
          :style="{ animationDelay: (1.0 + index * 0.18) + 's' }"
          @mouseenter="hold(index, true)"
          @mouseleave="hold(index, false)"
        >{{ t(link.labelKey) }}</router-link>
      </template>
    </nav>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { t, locale } from '../i18n';
import LangSwitch from '../components/LangSwitch.vue';

// ------------------------------------------------------------
// ナビゲーション定義
// ------------------------------------------------------------
const links = ref([
  { key: 'movie',     labelKey: 'landing.nav.movie',     path: '/works?category=Movie' },
  { key: 'instagram', labelKey: 'landing.nav.instagram', path: 'https://www.instagram.com/tenchisotozaki', external: true },
  { key: 'coverArt',  labelKey: 'landing.nav.coverArt',  path: '/works?category=CoverArt' },
  { key: 'music',     labelKey: 'landing.nav.music',     path: '/works?category=Music' },
  { key: 'profile',   labelKey: 'landing.nav.profile',   path: '/profile' },
]);

// ------------------------------------------------------------
// DVDスクリーンセーバー風の物理演算
//   - 壁で反射、文字同士も弾性衝突
//   - 跳ね返るたびに色が変わる
//   - 四隅にぴったり当たるとカウンターが上がる（これがゲーム部分）
// ------------------------------------------------------------
const stageEl = ref(null);
const cornerHits = ref(0);
const flashing = ref(false);

// くすませた低彩度の6色。跳ね返るたびにこの順で送っていく
const PALETTE = ['#efe9dd', '#c9b492', '#a49b8c', '#7e8b87', '#ab9382', '#8b8695'];
const SPEED_MIN = 65;          // px / 秒
const SPEED_MAX = 145;
const CORNER_WINDOW = 160;     // 縦横の反射がこのms以内に起きたら「コーナー」とみなす
const JITTER = 0.10;           // 反射のたびに進行方向へ加える揺らぎ（ラジアン, 約±6°）
const MIN_AXIS = 0.14;         // 壁と平行に近い角度で固まらないための下限（約8°）

const els = [];                // DOM要素（非リアクティブ）
const bodies = [];             // 物理状態（非リアクティブ：60fpsで書き換えるため）
let rafId = null;
let lastTime = 0;
let stageW = 0;
let stageH = 0;
let flashTimer = null;

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// router-link はコンポーネントなので $el から実DOMを取り出す
const setItemEl = (i, el) => {
  els[i] = el && el.$el ? el.$el : el;
};

const rand = (min, max) => min + Math.random() * (max - min);

// --- 初期配置：互いに重ならない位置を探す ---
const layout = () => {
  const stage = stageEl.value;
  if (!stage) return;
  stageW = stage.clientWidth;
  stageH = stage.clientHeight;

  bodies.length = 0;
  for (let i = 0; i < links.value.length; i++) {
    const el = els[i];
    if (!el) continue;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const maxX = Math.max(0, stageW - w);
    const maxY = Math.max(0, stageH - h);

    let x = 0, y = 0;
    for (let attempt = 0; attempt < 120; attempt++) {
      x = rand(0, maxX);
      y = rand(0, maxY);
      const clash = bodies.some((b) =>
        x < b.x + b.w + 24 && x + w + 24 > b.x && y < b.y + b.h + 24 && y + h + 24 > b.y
      );
      if (!clash) break;
    }

    // 角度は0〜360°の完全ランダム（そのあと壁と平行すぎる場合だけ補正）
    const speed = rand(SPEED_MIN, SPEED_MAX);
    const angle = Math.random() * Math.PI * 2;
    const ci = i % PALETTE.length;

    bodies.push({
      el, x, y, w, h,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      ci,
      held: false,
      lastWallX: -9999,
      lastWallY: -9999,
    });

    normalize(bodies[bodies.length - 1]);
    el.style.color = PALETTE[ci];
    el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
  }
};

// --- 角度と速さを整える ---
//   ・壁とほぼ平行なまま往復し続けるのを防ぐ（最低8°は傾ける）
//   ・文字同士の衝突で速度を交換すると速さがばらつくので、設定範囲に収め直す
const normalize = (b) => {
  const raw = Math.hypot(b.vx, b.vy) || 1;
  const sp = Math.min(Math.max(raw, SPEED_MIN), SPEED_MAX);
  if (Math.abs(b.vy) < raw * MIN_AXIS) b.vy = (b.vy >= 0 ? 1 : -1) * raw * MIN_AXIS;
  if (Math.abs(b.vx) < raw * MIN_AXIS) b.vx = (b.vx >= 0 ? 1 : -1) * raw * MIN_AXIS;
  const norm = Math.hypot(b.vx, b.vy) || 1;
  b.vx = (b.vx / norm) * sp;
  b.vy = (b.vy / norm) * sp;
};

// --- 反射のたびに進行方向を少しだけ回して、軌道が固定されないようにする ---
const jitter = (b) => {
  const a = (Math.random() * 2 - 1) * JITTER;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const vx = b.vx * cos - b.vy * sin;
  const vy = b.vx * sin + b.vy * cos;
  b.vx = vx;
  b.vy = vy;
  normalize(b);
};

// --- 反射のたびに色を送る ---
const shiftColor = (b) => {
  b.ci = (b.ci + 1) % PALETTE.length;
  b.el.style.color = PALETTE[b.ci];
};

const triggerCorner = () => {
  cornerHits.value++;
  flashing.value = true;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { flashing.value = false; }, 520);
};

// --- メインループ ---
const step = (now) => {
  const dt = Math.min((now - lastTime) / 1000, 0.05); // タブ復帰時の飛びを抑える
  lastTime = now;

  for (const b of bodies) {
    if (b.held) continue;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    let bouncedX = false;
    let bouncedY = false;

    if (b.x <= 0)                  { b.x = 0;                  b.vx = Math.abs(b.vx);  bouncedX = true; }
    else if (b.x + b.w >= stageW)  { b.x = stageW - b.w;       b.vx = -Math.abs(b.vx); bouncedX = true; }
    if (b.y <= 0)                  { b.y = 0;                  b.vy = Math.abs(b.vy);  bouncedY = true; }
    else if (b.y + b.h >= stageH)  { b.y = stageH - b.h;       b.vy = -Math.abs(b.vy); bouncedY = true; }

    if (bouncedX) b.lastWallX = now;
    if (bouncedY) b.lastWallY = now;
    if (bouncedX || bouncedY) { shiftColor(b); jitter(b); }

    // 縦と横の反射がほぼ同時 = 角に当たった
    if ((bouncedX || bouncedY) && Math.abs(b.lastWallX - b.lastWallY) < CORNER_WINDOW) {
      b.lastWallX = -9999;
      b.lastWallY = -9999;
      triggerCorner();
    }
  }

  // --- 文字同士の衝突（重なりが浅い軸で押し戻して速度を交換）---
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i];
      const c = bodies[j];
      const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x);
      const oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
      if (ox <= 0 || oy <= 0) continue;

      if (ox < oy) {
        const push = (ox / 2) * (a.x < c.x ? -1 : 1);
        if (!a.held) a.x += push;
        if (!c.held) c.x -= push;
        const tmp = a.vx; a.vx = c.vx; c.vx = tmp;
      } else {
        const push = (oy / 2) * (a.y < c.y ? -1 : 1);
        if (!a.held) a.y += push;
        if (!c.held) c.y -= push;
        const tmp = a.vy; a.vy = c.vy; c.vy = tmp;
      }
      shiftColor(a); jitter(a);
      shiftColor(c); jitter(c);
    }
  }

  for (const b of bodies) {
    b.el.style.transform = 'translate3d(' + b.x + 'px,' + b.y + 'px,0)';
  }

  rafId = requestAnimationFrame(step);
};

// --- ホバー中はその文字だけ止める（クリックしやすくするため）---
const hold = (index, on) => {
  const b = bodies[index];
  if (b) b.held = on;
};

const start = () => {
  if (rafId !== null || reducedMotion()) return;
  lastTime = performance.now();
  rafId = requestAnimationFrame(step);
};

const stop = () => {
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
};

// --- リサイズ：ステージ寸法を測り直して枠外に出た文字を戻す ---
const onResize = () => {
  const stage = stageEl.value;
  if (!stage) return;
  stageW = stage.clientWidth;
  stageH = stage.clientHeight;
  for (const b of bodies) {
    b.w = b.el.offsetWidth;
    b.h = b.el.offsetHeight;
    b.x = Math.min(Math.max(b.x, 0), Math.max(0, stageW - b.w));
    b.y = Math.min(Math.max(b.y, 0), Math.max(0, stageH - b.h));
    b.el.style.transform = 'translate3d(' + b.x + 'px,' + b.y + 'px,0)';
  }
};

// --- タブが非表示の間は止めておく ---
const onVisibility = () => {
  if (document.hidden) stop();
  else start();
};

onMounted(async () => {
  await nextTick();
  // Webフォントの読み込み後に測らないと幅がずれる
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (e) { /* 未対応ブラウザは無視 */ }
  }
  layout();
  start();
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
});

onBeforeUnmount(() => {
  stop();
  clearTimeout(flashTimer);
  window.removeEventListener('resize', onResize);
  document.removeEventListener('visibilitychange', onVisibility);
});

// 言語が変わると文字幅が変わるので測り直す
watch(locale, async () => {
  await nextTick();
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (e) { /* 無視 */ }
  }
  onResize();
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

/* ===== コーナーヒットの閃光 ===== */
.corner-flash {
  position: absolute;
  inset: 0;
  z-index: 8;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(ellipse at center, rgba(255, 250, 235, 0.16) 0%, rgba(201, 180, 146, 0.10) 45%, transparent 75%);
  box-shadow: inset 0 0 120px rgba(201, 180, 146, 0.5);
  transition: opacity 0.45s ease;
}
.corner-flash.is-on {
  opacity: 1;
  transition: opacity 0.06s ease;
}

/* ===== コーナーヒットのカウンター ===== */
.corner-counter {
  position: absolute;
  left: 50%;
  top: 30px;              /* 下辺は frame-label が埋まっているので上中央に置く */
  transform: translateX(-50%);
  z-index: 7;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  font-size: 0.62rem;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #c9b492;
  white-space: nowrap;
  pointer-events: none;
}
.counter-enter-active { transition: opacity 0.6s ease; }
.counter-enter-from   { opacity: 0; }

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

/* ===== 漂うナビゲーション ===== */
.nav-links {
  position: absolute;
  inset: 0;
  z-index: 3;
}

.nav-item {
  position: absolute;
  top: 0;
  left: 0;
  color: #f5f2ea;
  font-family: 'Cinzel', 'Georgia', 'Times New Roman', serif;
  font-weight: 500;
  font-size: min(80px, 6.5vw);
  letter-spacing: 0.02em;
  text-decoration: none;
  line-height: 1;
  white-space: nowrap;
  opacity: 0;
  will-change: transform;
  animation: driftIn 1.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  /* transform はJSが毎フレーム書き換えるのでtransitionには含めない */
  transition: text-shadow 0.5s ease, opacity 0.4s ease;
  text-shadow: 0 2px 30px rgba(0, 0, 0, 0.6);
}
.nav-item:hover {
  text-shadow: 0 0 46px rgba(201, 180, 146, 0.55), 0 2px 30px rgba(0, 0, 0, 0.6);
}

/* 日本語表示のときだけ、カタカナ＋昭和レトロな明朝（活版のかすれを再現した書体） */
.is-ja .nav-item {
  font-family: 'Zen Antique', 'Cinzel', 'Hiragino Mincho ProN', 'Yu Mincho', serif;
  font-weight: 400;
  font-size: min(62px, 5.4vw);
  letter-spacing: 0.1em;
}

@keyframes driftIn {
  from { opacity: 0; filter: blur(10px); }
  to   { opacity: 1; filter: blur(0); }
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
  .nav-item    { font-size: min(46px, 9vw); }
  .is-ja .nav-item { font-size: min(38px, 7.6vw); }
  .frame-label { font-size: 0.55rem; letter-spacing: 0.25em; }
  .frame-tl { top: 22px; left: 20px; }
  .frame-bl { bottom: 20px; left: 20px; }
  .frame-br { bottom: 20px; right: 20px; }
  .lang-corner { top: 18px; right: 20px; }
  .corner-counter { top: 22px; font-size: 0.5rem; letter-spacing: 0.24em; }
}

/* モーション控えめ設定への配慮：漂う動きを止め、その場に静止させる */
@media (prefers-reduced-motion: reduce) {
  .bg-video-wrap, .grain { animation: none; }
  .letterbox { display: none; }
  .corner-flash { display: none; }
  .nav-item, .frame-label, .lang-corner, .v-line, .h-line {
    animation-duration: 0.01s;
    animation-delay: 0s;
  }
}
</style>
