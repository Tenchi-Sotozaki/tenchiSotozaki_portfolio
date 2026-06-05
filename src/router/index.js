// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../views/Landing.vue'
import MainView from '../views/MainView.vue'

const routes = [
  { path: '/', component: LandingPage },
  { path: '/works', name: 'works', component: MainView }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router