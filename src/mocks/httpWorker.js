import {rest, setupWorker} from 'msw'

import {callSyntheticApi} from './syntheticApi'

// This configures a request mocking in the browser (=for e2e tests and for
// local development without the actual API). By default, a response is
// auto-generated on the fly.
const handlers = [
  rest.post(import.meta.env.VITE_API_URL, async (req, res, ctx) => {
    await new Promise((resolve) =>
      // eslint-disable-next-line no-undef
      setTimeout(resolve, import.meta.env.VITE_USE_MOCKED_API_LATENCY_MS || 0),
    )
    await req.text()

    const response = callSyntheticApi(req.body)

    return res(ctx.status(200), ctx.json(response))
  }),
]
export const httpWorker = setupWorker(...handlers)
