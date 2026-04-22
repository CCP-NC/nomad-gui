import {AuthType} from '../hooks/AuthContext'
import {isUploadVisibleForAll} from '../legacy/utils'
import {
  Coauthors,
  UploadResponse as ProjectResponse,
  UserGroupResponse,
} from '../models/graphResponseModels'

export type PermissionsData = Partial<
  Pick<
    ProjectResponse,
    | 'published'
    | 'with_embargo'
    | 'writers'
    | 'viewers'
    | 'main_author'
    | 'coauthors'
    | 'reviewers'
    | 'viewer_groups'
    | 'writer_groups'
  > & {
    authors?: Coauthors
  }
>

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

  const coauthorsList =
    coauthors || (authors || []).map((author) => author?.user_id)

  const reviewersList =
    reviewers || (viewers || []).map((viewer) => viewer?.user_id)

  const userGroupIds = userGroups?.map((group) => group.group_id) || []

  const isReviewerValue =
    user &&
    (reviewersList.includes(user.profile?.sub) ||
      viewer_groups?.some((group) => userGroupIds.includes(group)))

  const isCoauthorValue =
    user &&
    (coauthorsList.includes(user.profile?.sub) ||
      writer_groups?.some((group) => userGroupIds.includes(group)))

  const isVisibleForAll = isUploadVisibleForAll(sourceData)
  const shared =
    coauthorsList.length > 0 ||
    reviewersList.length > 0 ||
    !!(writer_groups?.length && writer_groups.length > 0) ||
    !!(viewer_groups?.length && viewer_groups.length > 0)
  // main_author could be both user id from normal api and UserResponse from graph api
  const isMainAuthorValue =
    user &&
    (main_author?.user_id === user.profile?.sub ||
      main_author === user.profile?.sub)

  const isReviewer = !!isReviewerValue
  const isCoauthor = !!isCoauthorValue
  const isMainAuthor = !!isMainAuthorValue

  const canRead = !!((published && !with_embargo) || isReviewer)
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
