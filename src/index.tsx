import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import reportWebVitals from './reportWebVitals'
import {indexRoute} from './pages/index'
import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/700.css'
import {ThemeProvider, createTheme} from '@mui/material'
import App from './components/App'
import {DataProvider} from './hooks/useData'
import {aboutRoute} from './pages/about'
import {RouteMatch, Router, useRoute} from './hooks/useRoute'
import {Redirect} from 'wouter'
import {uploadsRoute} from './pages/uploads'
import {JSONObject} from './utils/utils'
import api from './utils/api'
import {uploadRoute} from './pages/upload'
import {entryRoute} from './pages/entry'

const theme = createTheme({
  typography: {
    fontFamily: ['"Titilium Web"', 'sans-serif'].join(','),
    button: {
      fontWeight: 700,
    },
  },
  palette: {
    primary: {
      main: '#2A4CDF',
      dark: '#192E86',
      light: '#B3D8E6',
    },
    secondary: {
      main: '#008A67',
      light: '#80C583',
      dark: '#00533e',
    },
  },
})

const rootRoute = {
  path: '',
  component: App,
  children: [
    indexRoute,
    uploadsRoute,
    uploadRoute,
    entryRoute,
    aboutRoute,
    {
      path: '*',
      component: function RouteError() {
        const {location} = useRoute()
        console.error(`The path "${location}" does not match any route.`)
        return <Redirect to='/' />
      },
    },
  ],
}

async function loader(match: RouteMatch[]) {
  const query = {} as JSONObject
  match.reduce((query, match) => {
    if (match.path === '') {
      return query
    }
    const next = match.route.query ? {...match.route.query} : {}
    query[match.path] = next
    return next
  }, query)

  if (Object.keys(query).length === 0) {
    // TODO this is not good enough. Somehow the router should be informed
    // that we do not need to use loader and update immediately without
    // render. With this there will be no API call, but still two renders
    // because it will still go through useEffects.
    return match.map((match) => ({}))
  }
  const data = await api(query)

  let current = data
  const result = match.map((match) => {
    if (match.path !== '') {
      current = current[match.path] as JSONObject
    }
    return current
  })

  console.log('api', query)
  return result
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <DataProvider>
        <Router route={rootRoute} loader={loader} />
      </DataProvider>
    </ThemeProvider>
  </React.StrictMode>,
)

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
