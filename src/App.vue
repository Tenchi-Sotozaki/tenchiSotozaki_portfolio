<template>
  <router-view v-slot="{ Component }">
    <transition
      :css="false"
      @before-enter="onBeforeEnter"
      @enter="onEnter"
      @leave="onLeave"
    >
      <component :is="Component" />
    </transition>
  </router-view>
</template>

<script setup>
import { gsap } from 'gsap';

// 出現前の準備（透明にする）
const onBeforeEnter = (el) => {
  gsap.set(el, { opacity: 0 });
};

// 出現時のアニメーション
const onEnter = (el, done) => {
  gsap.to(el, {
    opacity: 1,
    duration: 0.6,
    ease: 'power2.out',
    onComplete: done
  });
};

// 離脱時のアニメーション（ページが消える動き）
const onLeave = (el, done) => {
  gsap.to(el, {
    opacity: 0,
    duration: 0.4,
    ease: 'power2.in',
    onComplete: done
  });
};
</script>

<style>
/* アニメーション中は重ならないように、遷移中だけ絶対配置にするための設定 */
.v-enter-active,
.v-leave-active {
  position: absolute;
  width: 100%;
}
</style>