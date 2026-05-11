import {createFileRoute} from '@tanstack/react-router'

import HomePage from '../pages/home/HomePage'
import {buildMinimalHead, buildNomadHead, isProduction} from './-utils'

export const Route = createFileRoute('/')({
  head: () => {
      if (!isProduction()) {
        return buildMinimalHead()
      }
  
      const title = 'NOMAD | FAIR Data Repository for Materials Science'
      const description =
        'NOMAD is a FAIR data repository for materials science, enabling data management, sharing, analysis, and reuse via open, AI-ready tools.'
      const url = 'https://nomad-lab.eu/prod/v1/gui/v2'
      const image = 'https://nomad-lab.eu/nomad-lab/assets/nomad.svg'
  
      return buildNomadHead({
        title,
        description,
        url,
        image,
        robots: 'index,follow,max-image-preview:large',
      })
    },
  component: HomePage,
})
