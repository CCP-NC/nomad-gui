import {AuthType} from '../hooks/AuthContext'
import {isUploadVisibleForAll} from '../legacy/utils'
import {UserGroupResponse} from '../models/graphResponseModels'

/**
 * A user reference as returned by either API. The uploads list sends ids.
 * The graph API sends user objects. Search metadata uses `authors` objects.
 */
export type UserReference = string | {user_id?: string | null}

export type PermissionsData = {
  published?: boolean
  with_embargo?: boolean
  writers?: UserReference[] | null
  viewers?: UserReference[] | null
  main_author?: UserReference | null
  coauthors?: UserReference[] | null
  reviewers?: UserReference[] | null
  viewer_groups?: string[] | null
  writer_groups?: string[] | null
  authors?: UserReference[] | null
}

function toUserId(user: UserReference | null | undefined): string | undefined {
  // Uploads-list payloads store a bare id. Graph payloads store `{user_id}`.
  // An empty string is not an id.
  const id = typeof user === 'string' ? user : user?.user_id
  return id || undefined
}

function toUserIds(
  users: readonly (UserReference | null | undefined)[] | null | undefined,
): string[] {
  if (!users) return []
  return users.flatMap((user) => {
    const id = toUserId(user)
    return id ? [id] : []
  })
}

export function getPermissions(
  user: AuthType['user'],
  userGroups: UserGroupResponse[],
  sourceData?: PermissionsData,
) {
  if (!sourceData) {
    return {
      canRead: false,
      canWrite: false,
      isReviewer: false,
      isCoauthor: false,
      isMainAuthor: false,
      isVisibleForAll: false,
      shared: false,
      hasUser: !!user,
    }
  }

  const {
    viewers,
    viewer_groups,
    writer_groups,
    published,
    with_embargo,
    main_author,
    coauthors,
    reviewers,
    authors,
  } = sourceData

  const userId = user?.profile?.sub
  // Upload and project payloads name these `coauthors` and `reviewers`.
  // Search results often only have `authors` and `viewers`. `??` keeps an
  // explicit empty list from being replaced by that fallback.
  const coauthorsList = toUserIds(coauthors ?? authors)
  const reviewersList = toUserIds(reviewers ?? viewers)
  const mainAuthorId = toUserId(main_author)

  const userGroupIds = userGroups?.map((group) => group.group_id) || []

  // A reviewer is listed directly, or belongs to a viewer group. Viewer groups
  // are read-only and also include coauthor groups, who are writers below.
  const isReviewerValue =
    !!userId &&
    (reviewersList.includes(userId) ||
      !!viewer_groups?.some((group) => userGroupIds.includes(group)))

  // A coauthor is listed directly, or belongs to a writer group. Writer groups
  // are the group form of coauthors.
  const isCoauthorValue =
    !!userId &&
    (coauthorsList.includes(userId) ||
      !!writer_groups?.some((group) => userGroupIds.includes(group)))

  const isVisibleForAll = isUploadVisibleForAll(sourceData)
  // Someone other than the sole main author has been granted access.
  const shared =
    coauthorsList.length > 0 ||
    reviewersList.length > 0 ||
    !!(writer_groups?.length && writer_groups.length > 0) ||
    !!(viewer_groups?.length && viewer_groups.length > 0)
  const isMainAuthorValue = !!userId && mainAuthorId === userId

  const isReviewer = !!isReviewerValue
  const isCoauthor = !!isCoauthorValue
  const isMainAuthor = !!isMainAuthorValue

  // Published uploads without an embargo are public. Reviewers can also read
  // embargoed and unpublished uploads. Write access is separate.
  const canRead = !!((published && !with_embargo) || isReviewer)
  // Same rule as the old GUI: the main author and coauthors can edit, and only
  // while the upload is unpublished. Publishing makes it read-only for everyone.
  const canWrite = !!(!published && (isCoauthor || isMainAuthor))

  return {
    canRead,
    canWrite,
    isReviewer,
    isCoauthor,
    isMainAuthor,
    isVisibleForAll,
    shared,
    hasUser: !!user,
  }
}
