import {describe, expect, it} from 'vitest'

import {AuthType} from '../hooks/AuthContext'
import {UserGroupResponse} from '../models/graphResponseModels'
import {getPermissions} from './permissions'

const user = {
  profile: {sub: 'loggedInUserId'},
} as AuthType['user']

function permissions(
  source: Parameters<typeof getPermissions>[2],
  groups: UserGroupResponse[] = [],
) {
  return getPermissions(user, groups, source)
}

describe('getPermissions', () => {
  it('lets a graph-api coauthor edit an unpublished project', () => {
    const result = permissions({
      published: false,
      main_author: {user_id: 'owner'},
      coauthors: [{user_id: 'loggedInUserId'}],
      reviewers: [],
    })

    expect(result.isCoauthor).toBe(true)
    expect(result.isMainAuthor).toBe(false)
    expect(result.canWrite).toBe(true)
  })

  it('lets an uploads-list coauthor id edit an unpublished project', () => {
    const result = permissions({
      published: false,
      main_author: 'owner',
      coauthors: ['loggedInUserId'],
    })

    expect(result.isCoauthor).toBe(true)
    expect(result.canWrite).toBe(true)
  })

  it('keeps a published coauthor read-only', () => {
    const result = permissions({
      published: true,
      main_author: {user_id: 'owner'},
      coauthors: [{user_id: 'loggedInUserId'}],
    })

    expect(result.isCoauthor).toBe(true)
    expect(result.canWrite).toBe(false)
  })

  it('recognizes a graph-api reviewer without granting write access', () => {
    const result = permissions({
      published: false,
      main_author: {user_id: 'owner'},
      coauthors: [],
      reviewers: [{user_id: 'loggedInUserId'}],
    })

    expect(result.isReviewer).toBe(true)
    expect(result.isCoauthor).toBe(false)
    expect(result.canWrite).toBe(false)
  })

  it('falls back to author objects when coauthors are absent', () => {
    const result = permissions({
      published: false,
      main_author: {user_id: 'owner'},
      authors: [{user_id: 'owner'}, {user_id: 'loggedInUserId'}],
    })

    expect(result.isCoauthor).toBe(true)
    expect(result.canWrite).toBe(true)
  })

  it('grants write access to a coauthor group on an unpublished project', () => {
    const result = permissions(
      {
        published: false,
        main_author: {user_id: 'owner'},
        coauthors: [],
        writer_groups: ['group-b'],
      },
      [{group_id: 'group-b'}],
    )

    expect(result.isCoauthor).toBe(true)
    expect(result.canWrite).toBe(true)
  })
})
