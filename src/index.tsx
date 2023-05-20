import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import reportWebVitals from './reportWebVitals'
import {Router} from './hooks/useRoute'
import {indexRoute} from './pages/index'
import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/700.css'
import {ThemeProvider, createTheme} from '@mui/material'
import App from './components/App'
import {DataProvider} from './hooks/useData'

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

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <DataProvider>
        <Router component={App} base='/prefix' root={indexRoute} />
      </DataProvider>
    </ThemeProvider>
  </React.StrictMode>,
)

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
