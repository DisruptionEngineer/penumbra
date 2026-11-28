import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import "./styles.css";

// Cesium reads its asset root from this global at load time; the static copy
// in vite.config.js places Workers, Assets and Widgets under /cesium.
window.CESIUM_BASE_URL = "/cesium";

createApp(App).use(createPinia()).mount("#app");
