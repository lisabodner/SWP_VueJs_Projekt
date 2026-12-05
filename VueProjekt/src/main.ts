import { createApp } from 'vue'
import { registerLicense } from '@syncfusion/ej2-base'
import App from './App.vue'
import router from './router'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import '@syncfusion/ej2-base/styles/bootstrap5.css'
import '@syncfusion/ej2-buttons/styles/bootstrap5.css'
import '@syncfusion/ej2-calendars/styles/bootstrap5.css'
import '@syncfusion/ej2-dropdowns/styles/bootstrap5.css'
import '@syncfusion/ej2-inputs/styles/bootstrap5.css'
import '@syncfusion/ej2-lists/styles/bootstrap5.css'
import '@syncfusion/ej2-navigations/styles/bootstrap5.css'
import '@syncfusion/ej2-popups/styles/bootstrap5.css'
import '@syncfusion/ej2-vue-schedule/styles/bootstrap5.css'
import './styles/notebook-theme.css'

// Lizenzschlüssel steht in .env
registerLicense(import.meta.env.VITE_SYNCFUSION_LICENSE_KEY ?? '')

createApp(App).use(router).mount('#app')
