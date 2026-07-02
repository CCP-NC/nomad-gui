/* eslint-disable */
/* Created by scripts/generate_models.sh */

/**
 * Transfer resource type, e.g. upload.
 */
export type ResourceType = string;
/**
 * Transfer resource id.
 */
export type ResourceId = string;
/**
 * The target user identifier (user_id, username, or email).
 */
export type TargetUser = string;
/**
 * Type of identifier provided in target_user.
 */
export type TargetUserType = "user_id" | "username" | "email";

export interface OwnershipTransferCreateRequest {
  resource_type: ResourceType;
  resource_id: ResourceId;
  target_user: TargetUser;
  target_user_type: TargetUserType;
}
