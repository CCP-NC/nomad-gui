import ReactDOM from 'react-dom/client'
import './index.css'
import reportWebVitals from './reportWebVitals'
import {indexRoute} from './pages/index'
import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/700.css'
import {ThemeProvider, createTheme} from '@mui/material'
import App from './components/App'
import {aboutRoute} from './pages/about'
import {Router} from './hooks/useRoute'
import {uploadsRoute} from './pages/uploads'
import {uploadRoute} from './pages/upload'
import {entryRoute} from './pages/entry'
import ErrorMessage from './components/ErrorMessage'
import {routerLoader} from './hooks/useData'
import {themeOptions} from './theme'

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

const theme = createTheme(themeOptions)

const rootRoute = {
  path: '',
  component: App,
  errorComponent: () => (
    <App>
      <ErrorMessage />
    </App>
  ),
  children: [indexRoute, uploadsRoute, uploadRoute, entryRoute, aboutRoute],
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  // <React.StrictMode>
  <ThemeProvider theme={theme}>
    <Router route={rootRoute} loader={routerLoader} />
  </ThemeProvider>,
  // </React.StrictMode>,
)

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
