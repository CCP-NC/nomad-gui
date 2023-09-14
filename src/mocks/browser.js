import { setupWorker, rest } from 'msw'
import { filterData, data } from './mockApi'
import mockedResponses from './mockResponses.json'

// This configures a request mocking in the browser (=for e2e tests and for
// local development without the actual API). By default, a response is
// auto-generated on the fly.
const handlers = [
  rest.post(import.meta.env.VITE_API_URL, async (req, res, ctx) => {
    const text = await req.text()
		const response = window.MOCKFILE
			? mockedResponses[text]
			: filterData(req.body, data)
    return res(
      ctx.status(200),
      ctx.json(response),
    )
  }),
]
export const worker = setupWorker(...handlers)
