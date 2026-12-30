import { createApp } from 'vue'
import './bootstrap'
import App from './App.vue'
import { bakedAssets, shellGzip } from 'virtual:offline'
import { configureExport } from './studio/export'

configureExport(shellGzip,bakedAssets)
createApp(App).mount('#app')
