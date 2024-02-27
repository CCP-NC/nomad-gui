export const ENV = {
  MODE: import.meta.env.MODE,
  BASE_URL: import.meta.env.BASE_URL,
  MOCKED_API_LATENCY: import.meta.env.VITE_USE_MOCKED_API_LATENCY_MS,
  USE_MOCKED_API: import.meta.env.VITE_USE_MOCKED_API === 'true',
  API_URL: import.meta.env.VITE_API_URL,
  LOAD_MORE_PAGE_SIZE: parseInt(import.meta.env.VITE_LOAD_MORE_PAGE_SIZE),
} as const
