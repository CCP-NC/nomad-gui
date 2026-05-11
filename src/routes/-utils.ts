import config from '../config'

export const isProduction = () => {
  if (typeof window === 'undefined') return false
  const url = window.location.href
  return (
    url.startsWith('https://nomad-lab.eu/prod/v1/') ||
    url.startsWith('http://localhost:3000')
  )
}

export const buildMinimalHead = () => {
  const meta: Array<Record<string, string>> = [
    {name: 'robots', content: 'noindex,nofollow'},
  ]

  const name = config.meta?.name
  const description = config.meta?.description

  if (name) meta.push({title: name})
  if (description) meta.push({name: 'description', content: description})

  return {meta}
}

type NomadHeadInput = {
  title: string
  description: string
  url: string
  image: string
  robots?: string
  keywords?: string
}

export const buildNomadHead = ({
  title,
  description,
  url,
  image,
  robots = 'index,follow',
  keywords,
}: NomadHeadInput) => {
  const meta: Array<Record<string, string>> = [
    {title},
    {name: 'description', content: description},
    {name: 'robots', content: robots},
  ]

  if (keywords) {
    meta.push({name: 'keywords', content: keywords})
  }

  meta.push(
    {property: 'og:title', content: title},
    {property: 'og:description', content: description},
    {property: 'og:type', content: 'website'},
    {property: 'og:url', content: url},
    {property: 'og:site_name', content: 'NOMAD'},
    {property: 'og:image', content: image},
    {property: 'og:image:alt', content: 'NOMAD materials science platform'},
    {name: 'twitter:card', content: 'summary_large_image'},
    {name: 'twitter:title', content: title},
    {name: 'twitter:description', content: description},
    {name: 'twitter:image', content: image},
    {name: 'twitter:url', content: url},
  )

  return {
    meta,
    links: [{rel: 'canonical', href: url}],
  }
}
