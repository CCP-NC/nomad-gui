import { exhaustiveOptions } from "./utils"

export type UploadMemberRole = 'reviewer' | 'coauthor'

export const uploadMemberRoleOptions = exhaustiveOptions<UploadMemberRole>()({
  coauthor: { value: 'coauthor', label: 'Coauthor', disabled: false },
  reviewer: { value: 'reviewer', label: 'Reviewer', disabled: false },
})