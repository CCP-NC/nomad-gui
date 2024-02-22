import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/700.css'
import ReactDOM from 'react-dom/client'

import Routes from './Routes'
import Theme from './components/theme/Theme'
import './index.css'

// import reportWebVitals from './reportWebVitals'

async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCKED_API !== 'true') {
    return
  }
  const {httpWorker} = await import('./mocks/httpWorker')
  const serviceWorker = import.meta.env.MODE === 'production' && {
    url: `${import.meta.env.BASE_URL}/mockServiceWorker.js`,
  }
  await httpWorker.start({
    ...(serviceWorker ? {serviceWorker} : {}),
    onUnhandledRequest: (request, print) => {
      if (request.url.toString().startsWith(import.meta.env.VITE_API_URL)) {
        print.error()
      }
    },
  })
}

enableMocking().then(() => {
  const root = ReactDOM.createRoot(
    document.getElementById('root') as HTMLElement,
  )
  root.render(
    // <React.StrictMode>
    <Theme>
      <Routes />
    </Theme>,
    // </React.StrictMode>
  )
})

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals()
