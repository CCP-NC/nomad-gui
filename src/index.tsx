import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/700.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import ErrorMessage from './components/ErrorMessage'
import Theme from './components/theme/Theme'
import App from './components/app/App'
import {routerLoader} from './hooks/useData'
import {Router} from './hooks/useRoute'
import './index.css'
import {aboutRoute} from './pages/about'
import {devRoute} from './pages/dev'
import {entryRoute} from './pages/entry'
import {indexRoute} from './pages/index'
import {uploadRoute} from './pages/upload'
import {uploadsRoute} from './pages/uploads'
import reportWebVitals from './reportWebVitals'
import {pageExampleRoute} from './components/page/ExamplePage'

if (
  import.meta.env.DEV === true &&
  import.meta.env.VITE_USE_GRAPH_API === 'false'
) {
  const {worker} = await import('./mocks/browser')
  worker.start({
    onUnhandledRequest: (request, print) => {
      if (request.url.toString().startsWith(import.meta.env.VITE_API_URL)) {
        print.error()
      }
    },
  })
}

const rootRoute = {
  path: '',
  component: App,
  errorComponent: () => (
    <App>
      <ErrorMessage />
    </App>
  ),
  children: [
    indexRoute,
    uploadsRoute,
    uploadRoute,
    entryRoute,
    aboutRoute,
    devRoute,
    pageExampleRoute,
  ],
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <React.StrictMode>
    <Theme>
      <Router route={rootRoute} loader={routerLoader} />
    </Theme>
  </React.StrictMode>,
)

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
