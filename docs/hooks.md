## useData

Allows to get data from the API. Issues an API request when the given query
changes (don't forget to memoize). Handles unmounts and new queries while
old queries are still running. Returns `undefined` is the current query is
not yet answered. Accepts two optional type parameters for query and response type.

```typescript
const query = useMemo(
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
const data = useData<Query, Response>(query)
```

## useDataForRoute

Similar to `useData`, but the query and response are automatically changed
based on the current route match. Query and response type parameters are
inferred from the given route.

```typescript
const query = useMemo(() => ({
  {
    entry_name: "*",
    entry_id: "*"
  },
}), [])
const data = useDataForRoute(query, entryRoute)
```

## useRoutData

Returns the data from the current route. This requires that the current route has a
query attached. The query is executed before render and there is always a
returned value. The optional route parameter allow infers the response type. You
can alternatively specify the response type as a type argument.

```typescript
const data = useRouteData(entryRoute)
```

Route queries can be simple queries, or functions creating a query. The functions
can take two arguments `params` and `query`. Where `params` is a dictionary with
the path parameters and `query` is a dictionary with the query parameters.
The query parameters do not support duplicate keys in the query. Here is an example:

```typescript
const uploadsRoute: Route<UploadsRequest, UploadsResponse> = {
  path: 'uploads',
  component: UploadsPage,
  query: (params, query) => ({
    m_request: {
      pagination: {
        page: parseInt(query.page) || 0,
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
