import {screen} from '@testing-library/react'
import {vi} from 'vitest'

import {render} from '../../utils/test.helper'

import {AuthType} from '../../hooks/AuthContext'
import {
  Coauthors,
  UploadResponse as ProjectResponse,
  UserGroupResponse,
  UserResponse,
} from '../../models/graphResponseModels'
import {getPermissions} from '../../utils/permissions'
import UploadStatus from './UploadStatus'

const renderWithAuth = (
  project: Partial<
    ProjectResponse & {authors: Coauthors; main_author: UserResponse | string}
  >,
  isLoggedIn = true,
  variant: 'default' | 'icon' = 'default',
  userGroups: UserGroupResponse[] = [],
) => {
  const user = isLoggedIn
    ? ({
        profile: {
          sub: 'loggedInUserId',
        },
      } as AuthType['user'])
    : undefined
  const permissions = getPermissions(user, userGroups, project)
  return render(
    <UploadStatus
      published={project?.published}
      with_embargo={project?.with_embargo}
      variant={variant}
      {...permissions}
    />,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('UploadStatus', () => {
  describe('Published states with tooltips', () => {
    it('shows correct tooltip for published project', async () => {
      renderWithAuth({published: true, with_embargo: false})
      screen.getByText('read-only')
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
      screen.getByText('editable')
      screen.getByText('embargoed')
      screen.getByLabelText(
        'Published with embargo by you and only accessible by you, coauthors and reviewers',
      )
    })

    it('shows correct work with main_author as user_id', async () => {
      renderWithAuth({
        published: true,
        with_embargo: true,
        main_author: 'loggedInUserId',
        authors: [],
        viewers: [],
      })
      screen.getByText('editable')
      screen.getByText('embargoed')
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
      screen.getByText('editable')
      screen.getByText('embargoed')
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
      screen.getByText('read-only')
      screen.getByText('embargoed')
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
      screen.getByText('read-only')
      screen.getByText('embargoed')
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
      screen.getByText('read-only')
      screen.getByText('embargoed')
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
      screen.getByText('read-only')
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
      screen.getByText('editable')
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
      screen.getByText('editable')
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
      screen.getByText('read-only')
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
      screen.getByText('read-only')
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
      screen.getByText('editable')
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
      screen.getByText('read-only')
      screen.getByText('private')
      screen.getByLabelText('Private')
    })
  })

  describe('Group based tooltips', () => {
    it('shows correct tooltip for published with embargo when accessible via viewer group', async () => {
      renderWithAuth(
        {
          published: true,
          with_embargo: true,
          main_author: {user_id: 'other-user'},
          authors: [],
          viewers: [],
          viewer_groups: ['group-A'],
        },
        true,
        'default',
        [{group_id: 'group-A'}],
      )
      screen.getByText('embargoed')
      screen.getByLabelText(
        'Published with embargo and accessible by you as a reviewer',
      )
    })

    it('shows correct tooltip for unpublished shared project when accessible via writer group', async () => {
      renderWithAuth(
        {
          published: false,
          main_author: {user_id: 'main-author'},
          authors: [{user_id: 'main-author'}],
          viewers: [],
          writer_groups: ['group-B'],
        },
        true,
        'default',
        [{group_id: 'group-B'}],
      )
      screen.getByText('shared')
      screen.getByLabelText(
        'Unpublished, accessible by you as a coauthor/writer',
      )
    })

    it('does not grant access via group if user is outside group', async () => {
      renderWithAuth(
        {
          published: false,
          main_author: {user_id: 'main-author'},
          authors: [{user_id: 'main-author'}],
          viewers: [],
          writer_groups: ['group-B'],
        },
        true,
        'default',
        [{group_id: 'group-C'}],
      )
      screen.getByText('private')
      screen.getByLabelText('Unpublished and not accessible by you')
    })
  })

  describe('Icon variant tooltips', () => {
    it('icon variant shows correct icons for published', async () => {
      renderWithAuth(
        {
          published: true,
          with_embargo: false,
        },
        true,
        'icon',
      )

      screen.getByTestId('LockIcon')
      screen.getByTestId('PublicIcon')
    })

    it('icon variant shows correct icons for published with embargo as main author', async () => {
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

      screen.getByTestId('EditIcon')
      screen.getByTestId('PrivacyTipIcon')
    })

    it('icon variant shows correct icons for unpublished visible to all', async () => {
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

      screen.getByTestId('LockIcon')
      screen.getByTestId('PublicIcon')
    })

    it('icon variant shows correct icons for shared as coauthor', async () => {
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

      screen.getByTestId('EditIcon')
      screen.getByTestId('GroupIcon')
    })

    it('icon variant shows correct icons for private as main author', async () => {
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

      screen.getByTestId('EditIcon')
      screen.getByTestId('PersonIcon')
    })

    it('icon variant shows correct icons for private when not accessible', async () => {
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

      screen.getByTestId('LockIcon')
      screen.getByTestId('PersonIcon')
    })
  })
})
