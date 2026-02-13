import {render, screen} from '@testing-library/react'

import {AuthContext, AuthType} from '../../hooks/AuthContext'
import {
  Coauthors,
  UploadResponse as ProjectResponse,
} from '../../models/graphResponseModels'
import UploadStatus from './UploadStatus'

const renderWithAuth = (
  project: Partial<ProjectResponse & {authors: Coauthors}>,
  isLoggedIn = true,
  variant: 'default' | 'icon' = 'default',
) => {
  const authValue = isLoggedIn
    ? ({
        user: {
          profile: {
            sub: 'loggedInUserId',
          },
        },
      } as AuthType)
    : undefined

  return render(
    <AuthContext.Provider value={authValue}>
      <UploadStatus data={project as ProjectResponse} variant={variant} />
    </AuthContext.Provider>,
  )
}

describe('UploadStatus', () => {
  describe('Published states with tooltips', () => {
    it('shows correct tooltip for published project', async () => {
      renderWithAuth({published: true, with_embargo: false})
      screen.getByText('published')
      screen.getByLabelText('Published and accessible by everyone')
    })

    it('shows correct tooltip for published with embargo as main author', async () => {
      renderWithAuth({
        published: true,
        with_embargo: true,
        main_author: {user_id: 'loggedInUserId'},
        authors: [],
        viewers: [],
      })
      screen.getByText('embargo')
      screen.getByLabelText(
        'Published with embargo by you and only accessible by you, coauthors and reviewers',
      )
    })

    it('shows correct tooltip for published with embargo as coauthor', async () => {
      renderWithAuth({
        published: true,
        with_embargo: true,
        main_author: {user_id: 'other-user'},
        authors: [{user_id: 'loggedInUserId'}],
        viewers: [],
      })
      screen.getByText('embargo')
      screen.getByLabelText(
        'Published with embargo and accessible by you as a coauthor',
      )
    })

    it('shows correct tooltip for published with embargo as reviewer', async () => {
      renderWithAuth({
        published: true,
        with_embargo: true,
        main_author: {user_id: 'other-user'},
        authors: [],
        viewers: [{user_id: 'loggedInUserId'}],
      })
      screen.getByText('embargo')
      screen.getByLabelText(
        'Published with embargo and accessible by you as a reviewer',
      )
    })

    it('shows correct tooltip for published with embargo when logged in but not authorized', async () => {
      renderWithAuth({
        published: true,
        with_embargo: true,
        main_author: {user_id: 'other-user'},
        authors: [],
        viewers: [],
      })
      screen.getByText('embargo')
      screen.getByLabelText('Published with embargo and not accessible by you')
    })

    it('shows correct tooltip for published with embargo when not logged in', async () => {
      renderWithAuth(
        {
          published: true,
          with_embargo: true,
          main_author: {user_id: 'other-user'},
          authors: [],
          viewers: [],
        },
        false,
      )
      screen.getByText('embargo')
      screen.getByLabelText(
        'Published with embargo and might become accessible after login',
      )
    })
  })

  describe('Unpublished states with tooltips', () => {
    it('shows correct tooltip for unpublished but visible to all', async () => {
      renderWithAuth({
        published: false,
        viewer_groups: ['all'],
        authors: [],
        viewers: [],
      })
      screen.getByText('visible')
      screen.getByLabelText('Unpublished but accessible by everyone')
    })

    it('shows correct tooltip for unpublished shared project as main author', async () => {
      renderWithAuth({
        published: false,
        main_author: {user_id: 'loggedInUserId'},
        authors: [{user_id: 'loggedInUserId'}, {user_id: 'coauthor-1'}],
        viewers: [{user_id: 'reviewer-1'}],
      })
      screen.getByText('shared')
      screen.getByLabelText(
        'Unpublished, accessible by you, coauthors and reviewers',
      )
    })

    it('shows correct tooltip for unpublished shared project as coauthor', async () => {
      renderWithAuth({
        published: false,
        main_author: {user_id: 'main-author'},
        authors: [{user_id: 'main-author'}, {user_id: 'loggedInUserId'}],
        viewers: [],
      })
      screen.getByText('shared')
      screen.getByLabelText(
        'Unpublished, accessible by you as a coauthor/writer',
      )
    })

    it('shows correct tooltip for unpublished shared project as reviewer', async () => {
      renderWithAuth({
        published: false,
        main_author: {user_id: 'main-author'},
        authors: [{user_id: 'main-author'}],
        viewers: [{user_id: 'loggedInUserId'}],
      })
      screen.getByText('shared')
      screen.getByLabelText('Unpublished, accessible by you as a reviewer')
    })

    it('shows correct tooltip for unpublished shared project when not accessible', async () => {
      renderWithAuth({
        published: false,
        main_author: {user_id: 'other-user'},
        authors: [{user_id: 'other-user'}, {user_id: 'coauthor-1'}],
        viewers: [{user_id: 'reviewer-1'}],
      })
      screen.getByText('private')
      screen.getByLabelText('Unpublished and not accessible by you')
    })

    it('shows correct tooltip for unpublished private project as main author', async () => {
      renderWithAuth({
        published: false,
        main_author: {user_id: 'loggedInUserId'},
        authors: [],
        viewers: [],
      })
      screen.getByText('private')
      screen.getByLabelText('Unpublished, only accessible by you')
    })

    it('shows correct tooltip for unpublished private project when not accessible', async () => {
      renderWithAuth({
        published: false,
        main_author: {user_id: 'other-user'},
        authors: [],
        viewers: [],
      })
      screen.getByText('private')
      screen.getByLabelText('Private')
    })
  })

  describe('Icon variant tooltips', () => {
    it('icon variant shows tooltip for published', async () => {
      renderWithAuth(
        {
          published: true,
          with_embargo: false,
        },
        true,
        'icon',
      )

      screen.getByTestId('PublicIcon')
      screen.getByLabelText('Published and accessible by everyone')
    })

    it('icon variant shows tooltip for published with embargo as main author', async () => {
      renderWithAuth(
        {
          published: true,
          with_embargo: true,
          main_author: {user_id: 'loggedInUserId'},
          authors: [],
          viewers: [],
        },
        true,
        'icon',
      )

      screen.getByTestId('PublicIcon')
      screen.getByLabelText(
        'Published with embargo by you and only accessible by you, coauthors and reviewers',
      )
    })

    it('icon variant shows tooltip for published with embargo when not logged in', async () => {
      renderWithAuth(
        {
          published: true,
          with_embargo: true,
          main_author: {user_id: 'other-user'},
          authors: [],
          viewers: [],
        },
        false,
        'icon',
      )

      screen.getByTestId('PublicIcon')
      screen.getByLabelText(
        'Published with embargo and might become accessible after login',
      )
    })

    it('icon variant shows tooltip for published with embargo when not accessible', async () => {
      renderWithAuth(
        {
          published: true,
          with_embargo: true,
          main_author: {user_id: 'other-user'},
          authors: [],
          viewers: [],
        },
        true,
        'icon',
      )

      screen.getByTestId('PublicIcon')
      screen.getByLabelText('Published with embargo and not accessible by you')
    })

    it('icon variant shows tooltip for unpublished visible to all', async () => {
      renderWithAuth(
        {
          published: false,
          viewer_groups: ['all'],
          authors: [],
          viewers: [],
        },
        true,
        'icon',
      )

      screen.getByTestId('VisibilityIcon')
      screen.getByLabelText('Unpublished but accessible by everyone')
    })

    it('icon variant shows tooltip for shared as coauthor', async () => {
      renderWithAuth(
        {
          published: false,
          main_author: {user_id: 'main-author'},
          authors: [{user_id: 'main-author'}, {user_id: 'loggedInUserId'}],
          viewers: [],
        },
        true,
        'icon',
      )

      screen.getByTestId('VisibilityIcon')
      screen.getByLabelText(
        'Unpublished, accessible by you as a coauthor/writer',
      )
    })

    it('icon variant shows tooltip for shared as reviewer', async () => {
      renderWithAuth(
        {
          published: false,
          main_author: {user_id: 'main-author'},
          authors: [{user_id: 'main-author'}],
          viewers: [{user_id: 'loggedInUserId'}],
        },
        true,
        'icon',
      )

      screen.getByTestId('VisibilityIcon')
      screen.getByLabelText('Unpublished, accessible by you as a reviewer')
    })

    it('icon variant shows tooltip for private as main author', async () => {
      renderWithAuth(
        {
          published: false,
          main_author: {user_id: 'loggedInUserId'},
          authors: [],
          viewers: [],
        },
        true,
        'icon',
      )

      screen.getByTestId('VisibilityIcon')
      screen.getByLabelText('Unpublished, only accessible by you')
    })

    it('icon variant shows tooltip for private when not accessible', async () => {
      renderWithAuth(
        {
          published: false,
          main_author: {user_id: 'other-user'},
          authors: [],
          viewers: [],
        },
        true,
        'icon',
      )

      screen.getByTestId('VisibilityOffIcon')
      screen.getByLabelText('Private')
    })
  })
})
