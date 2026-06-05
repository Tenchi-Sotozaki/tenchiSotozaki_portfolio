// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // ★ここが必要です！これがないとrouterが使えません

const app = createApp(App)

app.use(router) // ここで「routerを使います」と宣言
app.mount('#app')