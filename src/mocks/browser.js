import { setupWorker, rest } from 'msw'
import { callSyntheticApi } from './syntheticApi'
import { responses as defaultResponses } from './mockResponses'


// This function dynamically loads a js file and gets the matching object based on query text.
// The js file is either defined in the global window object as the MOCKFILE
// or it defaults to the mockResponses.js file.
async function fetchMockedResponse(text) {
  if (!window.MOCKFILE) {
    return defaultResponses[text]
  }
  // vite cannot analyze dyanmic import formats, and only supports loading js files dynamically
  const { responses } = await import(window.MOCKFILE
    /* @vite-ignore */
  )
  return responses[text]
}

// This configures a request mocking in the browser (=for e2e tests and for
// local development without the actual API). By default, a response is
// auto-generated on the fly.
const handlers = [
  rest.post(import.meta.env.VITE_API_URL, async (req, res, ctx) => {
    // await new Promise(resolve => setTimeout(resolve, 500))
    const text = await req.text()

    let response = import.meta.env.VITE_MOCKED_RESPONSES == "JSON_DATA"
      ? await fetchMockedResponse(text) : callSyntheticApi(req.body)

    if (!response) {
      console.log("Mocked response was undefined, falling back on using on-the-fly generated data", text)
      response = callSyntheticApi(req.body)
    }

    return res(
      ctx.status(200),
      ctx.json(response),
    )
  }),
]
export const worker = setupWorker(...handlers)
