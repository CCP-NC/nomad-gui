import {rest, setupWorker} from 'msw'

import {callSyntheticApi} from './syntheticApi'

// This configures a request mocking in the browser (=for e2e tests and for
// local development without the actual API). By default, a response is
// auto-generated on the fly.
const handlers = [
  rest.post(
    `${import.meta.env.VITE_API_URL}/graph/query`,
    async (req, res, ctx) => {
      await new Promise((resolve) =>
        // eslint-disable-next-line no-undef
        setTimeout(
          resolve,
          import.meta.env.VITE_USE_MOCKED_API_LATENCY_MS || 0,
        ),
      )
      await req.text()

      const response = callSyntheticApi(req.body)

      return res(ctx.status(200), ctx.json(response))
    },
  ),
  rest.get(
    `${import.meta.env.VITE_API_URL}/uploads/:uploadId/raw/*`,
    async (req, res, ctx) => {
      const regex = /\/uploads\/([^/]+)\/raw\/(.*)$/
      const matches = req.url.pathname.match(regex)

      if (!matches) {
        return res(ctx.status(404))
      }

      const sampleRes = async (path) => {
        // eslint-disable-next-line no-undef
        const buffer = await fetch(path).then((response) =>
          response.arrayBuffer(),
        )
        return res(ctx.status(200), ctx.body(buffer))
      }

      const remainingPath = matches[2]
      const prefix =
        import.meta.env.MODE === 'production' ? import.meta.env.BASE_URL : ''
      if (remainingPath.endsWith('.json')) {
        return sampleRes(`${prefix}/sample.json`)
      } else if (remainingPath.endsWith('.pdf')) {
        return sampleRes(`${prefix}/sample.pdf`)
      }
      return sampleRes(`${prefix}/sample.txt`)
    },
  ),
]
export const httpWorker = setupWorker(...handlers)
