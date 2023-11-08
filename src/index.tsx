import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/700.css'
import {Box} from '@mui/material'
import ReactDOM from 'react-dom/client'

import ErrorMessage from './components/ErrorMessage'
import App from './components/app/App'
import {mdxPageRoute} from './components/page/MdxPage'
import Theme from './components/theme/Theme'
import {routerLoader} from './hooks/useData'
import {Router} from './hooks/useRoute'
import './index.css'
import Analyze from './pages/Analyze.mdx'
import Explore from './pages/Explore.mdx'
import {aboutRoute} from './pages/about'
import {devRoute} from './pages/dev'
import {entryRoute} from './pages/entry/entry'
import {indexRoute} from './pages/index'
import uploadRoute from './pages/upload/uploadRoute'
import uploadsRoute from './pages/uploads/uploadsRoute'
import reportWebVitals from './reportWebVitals'

if (
  import.meta.env.DEV === true &&
  import.meta.env.VITE_USE_MOCKED_API === 'true'
) {
  const {httpWorker} = await import('./mocks/httpWorker')
  httpWorker.start({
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
      <Box sx={{margin: 2}}>
        <ErrorMessage />
      </Box>
    </App>
  ),
  children: [
    indexRoute,
    uploadsRoute,
    uploadRoute,
    entryRoute,
    mdxPageRoute('explore', Explore),
    mdxPageRoute('analyze', Analyze),
    aboutRoute,
    devRoute,
  ],
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  // <React.StrictMode>
  <Theme>
    <Router route={rootRoute} loader={routerLoader} />
  </Theme>,
  // </React.StrictMode>,
)

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
