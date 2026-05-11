import {expect} from 'vitest'

interface HeadResult {
  meta?: (object | undefined)[]
  links?: (object | undefined)[]
}

export const expectNomadHead = (
  head: HeadResult | undefined,
  expected: {
    title: string
    description: string
    url: string
    image: string
    robots?: string
    keywords?: string
  },
) => {
  const meta = [
    expect.objectContaining({title: expected.title}),
    expect.objectContaining({
      name: 'description',
      content: expected.description,
    }),
    expect.objectContaining({
      name: 'robots',
      content: expected.robots ?? 'index,follow',
    }),
    expect.objectContaining({
      property: 'og:title',
      content: expected.title,
    }),
    expect.objectContaining({
      property: 'og:description',
      content: expected.description,
    }),
    expect.objectContaining({
      property: 'og:type',
      content: 'website',
    }),
    expect.objectContaining({
      property: 'og:url',
      content: expected.url,
    }),
    expect.objectContaining({
      property: 'og:site_name',
      content: 'NOMAD',
    }),
    expect.objectContaining({
      property: 'og:image',
      content: expected.image,
    }),
    expect.objectContaining({
      property: 'og:image:alt',
      content: 'NOMAD materials science platform',
    }),
    expect.objectContaining({
      name: 'twitter:card',
      content: 'summary_large_image',
    }),
    expect.objectContaining({
      name: 'twitter:title',
      content: expected.title,
    }),
    expect.objectContaining({
      name: 'twitter:description',
      content: expected.description,
    }),
    expect.objectContaining({
      name: 'twitter:image',
      content: expected.image,
    }),
    expect.objectContaining({
      name: 'twitter:url',
      content: expected.url,
    }),
  ]

  if (expected.keywords) {
    meta.push(
      expect.objectContaining({
        name: 'keywords',
        content: expected.keywords,
      }),
    )
  }

  expect(head).toEqual({
    meta: expect.arrayContaining(meta),
    links: expect.arrayContaining([
      expect.objectContaining({
        rel: 'canonical',
        href: expected.url,
      }),
    ]),
  })
}

export const expectNotForbiddenHead = (head: HeadResult | undefined) => {
  const forbidden = /\bnomad\b/i

  const scan = (obj: (object | undefined)[] | undefined) => {
    if (!obj) return

    for (const entry of obj) {
      if (!entry) continue
      for (const value of Object.values(entry)) {
        if (typeof value === 'string' && forbidden.test(value)) {
          throw new Error(
            `NOMAD keyword is forbidden and against license: ${JSON.stringify(entry)}`,
          )
        }
      }
    }
  }

  scan(head?.meta)
  scan(head?.links)
}
