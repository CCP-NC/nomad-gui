import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/700.css'
import {LocalizationProvider} from '@mui/x-date-pickers'
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFnsV3'
import {QueryClientProvider} from '@tanstack/react-query'
import ReactDOM from 'react-dom/client'
import {RecoilRoot} from 'recoil'

import '../node_modules/react-grid-layout/css/styles.css'
import '../node_modules/react-resizable/css/styles.css'
import {ApiProvider} from './api/ApiProvider'
import {queryClient} from './api/queryClient'
import DevTools from './components/devTools/DevTools'
import Router from './components/routing/Router'
import SnackBar from './components/snackbar/Snackbar'
import SnackbarProvider from './components/snackbar/SnackbarProvider'
import Theme from './components/theme/Theme'
import UnitProvider from './components/units/UnitProvider'
import {UserStorageProvider} from './components/userStorage/UserStorageProvider'
import {AuthProvider, AuthProviderOIDC} from './hooks/AuthProvider'
import {NorthToolsProvider} from './hooks/NorthToolsProvider'
import './index.css'

// import reportWebVitals from './reportWebVitals'

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  // <React.StrictMode>

  <LocalizationProvider dateAdapter={AdapterDateFns}>
    <QueryClientProvider client={queryClient}>
      <RecoilRoot>
        <UserStorageProvider>
          <Theme>
            <SnackbarProvider>
              <AuthProviderOIDC>
                <AuthProvider>
                  <ApiProvider>
                    <UnitProvider>
                      <DevTools enabled>
                        <NorthToolsProvider>
                          <Router />
                          <SnackBar />
                        </NorthToolsProvider>
                      </DevTools>
                    </UnitProvider>
                  </ApiProvider>
                </AuthProvider>
              </AuthProviderOIDC>
            </SnackbarProvider>
          </Theme>
        </UserStorageProvider>
      </RecoilRoot>
    </QueryClientProvider>
  </LocalizationProvider>,
  // </React.StrictMode>
)

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals()
