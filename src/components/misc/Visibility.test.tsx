import {render, screen} from '@testing-library/react'

import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import Visibility from './Visibility'

describe('Visibility', () => {
  it.each([
    ['published', {published: true, with_embargo: false}],
    [
      'shared',
      {published: true, with_embargo: true, writers: [1], viewers: [1]},
    ],
    ['private', {published: false, writers: [], viewers: []}],
  ])('renders %s', (label, project) => {
    render(<Visibility project={project as ProjectResponse} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
