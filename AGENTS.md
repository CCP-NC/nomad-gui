# AGENTS.md

## API

- Two-tier system: `useApi` for low-level calls, TanStack Query for almost all queries and mutations to ensure correct caching and loading logic.
- The `useApi` Hook: The `useApi` hook returns an object (`Api`) for interacting with the NOMAD API. This hook
  ensures that
  - Correct authentication headers are attached to requests
  - Loading states are properly managed (triggering progress bars)
  - Errors are consistently handled and transformed

  The API client is intentionally **low-level** - it does not provide caching or request deduplication. This makes it composable and suitable for use in many contexts.

- TanStack Query: We use [TanStack Query](https://tanstack.com/query/latest) for:
  - **Caching**: Automatic caching with configurable stale times
  - **Background refetching**: Keep data fresh without blocking UI
  - **Request deduplication**: Multiple components requesting the same data share one request
  - **Loading/error states**: Consistent handling of async states
  - **Optimistic updates**: Update UI before server confirms changes

- Query Functions: Query functions are defined in `src/api/queries.ts`. They return TanStack Query options
  objects that can be used with `useQuery` or `useSuspenseQuery`. We use factory functions that accept the API client and parameters, returning a query options object. Choose appropriate stale times based on how often data changes.

- Mutations: Mutations for modifying data are defined in `src/api/mutations.ts`. They handle:
  - Making POST/PUT/DELETE requests
  - Invalidating relevant cached queries after success

- Resource-Specific Hooks: For commonly used resources, we provide custom hooks that encapsulate the query logic.
  These are located in `src/hooks/`.
- Reloading Data: The `useReload` hook provides a way to force-refresh data.

- Loading States: The API automatically manages a global loading state that can be accessed with the `useIsApiLoading` hook. To suppress loading indicators for background requests, use the `noLoading` option:

  ```tsx
  await api.get('my-endpoint', undefined, {noLoading: true})
  ```

- Error Handling: API errors are transformed into `ApiError` instances with status codes. TanStack Query provides error states in hooks.

- Best Practices:
  1. **Use query factories**: Define queries in `src/api/queries.ts` as reusable factory functions
  2. **Use mutations for writes**: Define mutations in `src/api/mutations.ts` with proper cache invalidation
  3. **Choose appropriate stale times**: Use short times for frequently changing data, longer for stable data
  4. **Prefer `useSuspenseQuery`**: When used with React Suspense boundaries for cleaner loading states
  5. **Invalidate broadly after mutations**: Ensure all affected queries are invalidated.
  6. **Use the `select` option**: Transform API responses at the query level, not in components
