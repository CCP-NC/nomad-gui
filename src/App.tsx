import {useMemo} from 'react'
import {Link, useLocation} from 'react-router-dom'
import {useConfig} from './config'
import DataProvider, {useEntry, useExampleData, useUpload} from './data'
import {useRoute} from './routing'

// URL:          https://host.com/prefix/gui/uploads/:id/entries/:id/archive/run/systems/:index/atoms/atom_positions
// Bread crumbs: uploads / upload / entry / archive / run / systems / atoms / atom_positions
// Layout:       - page type, depends on resource type, determined by route
//               - some elements depend on route
// Views:        user/nave, upload, entry, other-things, schema, main:value, main:definition

// route -> initial layout -> subscriptions
// route + data -> more layout -> subscriptions

type JSONValue = string | number | boolean | JSONObject | Array<JSONValue>

type JSONObject = {[x: string]: JSONValue}

function useRouterPath(): string[] {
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
  const path = useRouterPath()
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
  const {previousPathname, pathname} = useRoute()
  const data = useLocalData()

  return (
    <>
      <div>
        <div>Main:</div>
        {previousPathname && <Link to={previousPathname}>..</Link>}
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

export function BreadCrumbs() {
  const {path} = useRoute()

  return (
    <div>
      Bread crumbs:&nbsp;
      <Link to={'/'}>HOME</Link>&nbsp;
      {path.map(({pathname, value}, index) => (
        <span key={index}>
          <Link to={pathname}>{value}</Link>
          &nbsp;
        </span>
      ))}
    </div>
  )
}

function Upload() {
  const upload = useUpload()
  if (!upload) {
    return null
  }

  return (
    <div>
      <b>
        Upload(<span>{upload.upload_id}</span>):{' '}
        <span>{upload.upload_name}</span>
      </b>
    </div>
  )
}

function Entry() {
  const entry = useEntry()
  if (!entry) {
    return null
  }

  return (
    <div>
      <b>
        Entry(<span>{entry.entry_id}</span>): <span>{entry.entry_name}</span>
      </b>
    </div>
  )
}

function App() {
  const {upload, entry} = useRoute()
  return (
    <DataProvider>
      <div>Welcome to NOMAD</div>
      <BreadCrumbs />
      {upload && <Upload />}
      {entry && <Entry />}
      <Main />
    </DataProvider>
  )
}

export default App
