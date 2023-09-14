import { rest } from 'msw'
import { setupServer } from 'msw/node'
import mockedResponses from './mockResponses.json'

// This configures a request mocking server in NodeJS (=for unit tests). The
// response values are set up by the unit test during test initialization.
export const handlers = [
  rest.post(import.meta.env.VITE_API_URL, async (req, res, ctx) => {
    const text = await req.text()
    return res(
      ctx.status(200),
      ctx.json(mockedResponses[text]),
    )
  }),
]
export const server = setupServer(...handlers)
