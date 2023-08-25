## useData

Allows to get data from the API. Issues an API request when the given request
changes (don't forget to memoize). Handles unmounts and new queries while
old queries are still running. Returns `undefined` is the current request is
not yet answered. Accepts two optional type parameters for request and response type.

```typescript
const request = useMemo(
  () => ({
    uploads: {
      '*': {
        upload_name: '*',
        upload_id: '*',
      },
    },
  }),
  [],
)
const data = useData<GraphRequest, GraphResponse>(request)
```

## useDataForRoute

Similar to `useData`, but the request and response are automatically changed
based on the current route match. Query and response type parameters are
inferred from the given route.

```typescript
const request = useMemo(() => ({
  {
    entry_name: "*",
    entry_id: "*"
  },
}), [])
const data = useDataForRoute(request, entryRoute)
```

## useRoutData

Returns the data from the current route. This requires that the current route has a
request attached. The request is executed before render and there is always a
returned value. The optional route parameter allow infers the response type. You
can alternatively specify the response type as a type argument.

```typescript
const data = useRouteData(entryRoute)
```

Route requests can be simple requests, or functions creating a request. The functions
can take two arguments `params` and `search`. Where `params` is a dictionary with
the path parameters and `search` is a dictionary with the query string/search URL parameters.
Here is an example:

```typescript
const uploadsRoute: Route<UploadsRequest, UploadsResponse> = {
  path: 'uploads',
  component: UploadsPage,
  request: (params, search) => ({
    m_request: {
      pagination: {
        page: parseInt(search.page) || 0,
      },
    },
    '*': {
      upload_name: '*',
    },
  }),
}
```

## useRouteError

Should only be used in a routes `errorComponent` and returns the current error.

## useRoute

## useParams

## useDependencies

## useSearch

Allows you to access the query string/search parameters in the URL.

```typescript

const route = makeRoute({
  validateSearch: (search) => {
    return {
      page = parseInt(search.page) || 0
    }
  }
})

function Component() {
  const {search} = useRoute(route)
  ...
}
```
