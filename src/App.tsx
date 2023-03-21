import {useMemo} from 'react'
import {Routes, Route, Link, useLocation, useParams} from 'react-router-dom'
import {useConfig} from './config'
import DataProvider, {useExampleData} from './data'

// URL:          https://host.com/prefix/gui/uploads/:id/entries/:id/archive/run/systems/:index/atoms/atom_positions
// Bread crumbs: uploads / upload / entry / archive / run / systems / atoms / atom_positions
// Layout:       - page type, depends on resource type, determined by route
//               - some elements depend on route
// Views:        user/nave, upload, entry, other-things, schema, main:value, main:definition

// route -> initial layout -> subscriptions
// route + data -> more layout -> subscriptions

type JSONValue = string | number | boolean | JSONObject | Array<JSONValue>

type JSONObject = {[x: string]: JSONValue}

function usePath(): string[] {
  const {pathname} = useLocation()
  return useMemo(
    () => pathname.split('/').filter((segment) => segment !== ''),
    [pathname],
  )
}

function Json({data}: {data: JSONValue}) {
  return <pre>{JSON.stringify(data, null, 4)}</pre>
}

function useLocalData(): JSONValue {
  const path = usePath()
  const data = useExampleData() as JSONObject
  return path.reduce((data, segment) => data[segment] as JSONObject, data)
}

function join(a: string, b: string): string {
  if (a.endsWith('/')) {
    return a + b
  } else {
    return a + '/' + b
  }
}

function Main() {
  const {debug} = useConfig()
  const {pathname} = useLocation()
  const path = usePath()
  const data = useLocalData()

  return (
    <>
      <div>
        <div>Main:</div>
        {path.length > 0 && <Link to={join(pathname, '..')}>..</Link>}
        {typeof data === 'object' &&
          Object.keys(data).map((key) => (
            <div key={key}>
              <Link to={join(pathname, key)}>{key}</Link>
            </div>
          ))}
      </div>

      {debug && (
        <div>
          <div>Debug:</div>
          <Json data={data} />
        </div>
      )}
    </>
  )
}

function BreadCrumbs() {
  const path = usePath()

  return (
    <div>
      Bread crumbs:&nbsp;
      <Link to={'/'}>HOME</Link>&nbsp;
      {path.map((segment, index) => (
        <span key={index}>
          <Link
            to={path
              .slice(0, index + 1)
              .reduce((pathname, segment) => join(pathname, segment), '/')}
          >
            {segment}
          </Link>
          &nbsp;
        </span>
      ))}
    </div>
  )
}

function Upload() {
  const params = useParams()

  return (
    <div>
      <b>Upload: {params.upload_id}</b>
    </div>
  )
}

function Entry() {
  const params = useParams()

  return (
    <div>
      <b>Entry: {params.entry_id}</b>
    </div>
  )
}

function App() {
  return (
    <DataProvider>
      <div>Welcome to NOMAD</div>
      <BreadCrumbs />
      <Routes>
        <Route path='/uploads/:upload_id/*' element={<Upload />} />
      </Routes>
      <Routes>
        <Route
          path='/uploads/:upload_id/entries/:entry_id/*'
          element={<Entry />}
        />
      </Routes>
      <Main />
    </DataProvider>
  )
}

export default App
