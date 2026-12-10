import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './main.css' 
import App from './App.vue'
import router from './router'
import "@fontsource-variable/open-sans/wght.css";
import '@fontsource/oi'
import '@fontsource/racing-sans-one'
import '@fontsource/gasoek-one'
import '@fontsource/kumar-one'
import '@fontsource/passion-one'
import '@fontsource/berkshire-swash'
import '@fontsource/bevan'


createApp(App).use(createPinia()).use(router).mount('#app')
