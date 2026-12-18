import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/600.css'
import '@fontsource/titillium-web/700.css'
import {LocalizationProvider} from '@mui/x-date-pickers'
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFnsV3'
import {QueryClientProvider} from '@tanstack/react-query'
import {Provider} from 'jotai'
import ReactDOM from 'react-dom/client'

import '../node_modules/react-grid-layout/css/styles.css'
import '../node_modules/react-resizable/css/styles.css'
import {ApiProvider} from './api/ApiProvider'
import {queryClient} from './api/queryClient'
import AuthErrorNotifier from './components/app/AuthErrorNotifier'
import DevTools from './components/devTools/DevTools'
import {LocalStorageProvider} from './components/localStorage/LocalStorageProvider'
import {NotificationsProvider} from './components/notifications/useNotifications'
import Router from './components/routing/Router'
import {NmrIsotopeProvider} from './components/search/nmr/nmrIsotopes'
import SnackBar from './components/snackbar/Snackbar'
import SnackbarProvider from './components/snackbar/SnackbarProvider'
import Theme from './components/theme/Theme'
import {TourProvider} from './components/tour/TourProvider'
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
      <Provider>
        <LocalStorageProvider>
          <AuthProviderOIDC>
            <AuthProvider>
              <UserStorageProvider>
                <Theme>
                  <SnackbarProvider>
                    <AuthErrorNotifier />
                    <ApiProvider>
                      <NotificationsProvider>
                        <UnitProvider>
                          <TourProvider>
                            <DevTools enabled>
                              <NorthToolsProvider>
                                <NmrIsotopeProvider>
                                  <Router />
                                  <SnackBar />
                                </NmrIsotopeProvider>
                              </NorthToolsProvider>
                            </DevTools>
                          </TourProvider>
                        </UnitProvider>
                      </NotificationsProvider>
                    </ApiProvider>
                  </SnackbarProvider>
                </Theme>
              </UserStorageProvider>
            </AuthProvider>
          </AuthProviderOIDC>
        </LocalStorageProvider>
      </Provider>
    </QueryClientProvider>
  </LocalizationProvider>,
  // </React.StrictMode>
)

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals()
