import { registerLicense } from '@syncfusion/ej2-base'
registerLicense(
  'Ngo9BigBOggjHTQxAR8/V1JHaF5cWWdCf1FpRmJGdld5fUVHYVZUTXxaS00DNHVRdkdlWXpcdnRdRWNZV0d3V0tWYEo=',
)

import { createApp } from 'vue'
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
import './styles/apple-theme.css'

const [{ default: App }, { default: router }] = await Promise.all([
  import('./App.vue'),
  import('./router'),
])

const app = createApp(App)

app.use(router)

app.mount('#app')
