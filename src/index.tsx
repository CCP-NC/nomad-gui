import React, {useMemo} from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'
import reportWebVitals from './reportWebVitals'
import {
  createBrowserRouter,
  RouterProvider,
  useRouteError,
  isRouteErrorResponse
} from 'react-router-dom'
import {NomadTest} from './Nomad'
import {ConfigProvider} from './config'

function ErrorPage() {
  const error = useRouteError()

  const message = useMemo(() => {
    if (isRouteErrorResponse(error)) {
      return error.statusText
    } else if (error instanceof Error) {
      return error.message
    } else {
      return 'unexpected error'
    }
  }, [error])

  return (
    <div id='error-page'>
      <h1>Oops!</h1>
      <p>Sorry, an unexpected error has occurred.</p>
      <p>
        <i>{message}</i>
      </p>
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: '/*',
    element: <App />,
    errorElement: <ErrorPage />
  },
  {
    path: '/tests/nomad',
    element: <NomadTest />,
    errorElement: <ErrorPage />
  }
])

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <React.StrictMode>
    <ConfigProvider>
      <RouterProvider router={router} />
    </ConfigProvider>
  </React.StrictMode>
)

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
