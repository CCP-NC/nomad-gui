import {http} from 'msw'
import {setupWorker} from 'msw/browser'

import {callSyntheticApi, callSyntheticEditApi, getData} from './syntheticApi'

// This configures a request mocking in the browser (=for e2e tests and for
// local development without the actual API). By default, a response is
// auto-generated on the fly.
const handlers = [
  http.post(
    `${import.meta.env.VITE_MOCKED_API_URL}/graph/query`,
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
  http.post(
    `${import.meta.env.VITE_MOCKED_API_URL}/entries/:entryId/edit`,
    async (req, res, ctx) => {
      const regex = /\/entries\/([^/]+)\/edit$/
      const matches = req.url.pathname.match(regex)

      if (!matches) {
        return res(ctx.status(404))
      }

      const entryId = matches[1]

      await new Promise((resolve) =>
        // eslint-disable-next-line no-undef
        setTimeout(
          resolve,
          import.meta.env.VITE_USE_MOCKED_API_LATENCY_MS || 0,
        ),
      )
      await req.text()

      try {
        const response = callSyntheticEditApi(entryId, req.body)
        return res(ctx.status(200), ctx.json(response))
      } catch (e) {
        return res(ctx.status(400), ctx.json({error: e.message}))
      }
    },
  ),
  http.get(
    `${import.meta.env.VITE_MOCKED_API_URL}/uploads/:uploadId/raw/*`,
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
      const uploadId = matches[1]
      const prefix =
        import.meta.env.MODE === 'production' ? import.meta.env.BASE_URL : ''
      const data = getData()
      const entries = data.uploads[uploadId]?.entries || {}
      const entryId = Object.keys(entries).find((entryId) => {
        const entry = entries[entryId]
        if (entry.mainfile_path === remainingPath) {
          return true
        }
      })
      const entry = entries[entryId]
      if (entry) {
        return res(
          ctx.status(200),
          ctx.body(JSON.stringify({data: entry.archive.data})),
        )
      } else if (remainingPath.endsWith('.json')) {
        return sampleRes(`${prefix}/sample.json`)
      } else if (remainingPath.endsWith('.pdf')) {
        return sampleRes(`${prefix}/sample.pdf`)
      }
      return sampleRes(`${prefix}/sample.txt`)
    },
  ),
]
export const httpWorker = setupWorker(...handlers)
