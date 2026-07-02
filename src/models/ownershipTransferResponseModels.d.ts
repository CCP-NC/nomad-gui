/* eslint-disable */
/* Created by scripts/generate_models.sh */

export type TransferId = string;
export type ResourceType = string;
export type ResourceId = string;
export type ResourceName = string;
export type SourceUserId = string;
export type TargetUserId = string;
export type RequestedAt = string;
export type UpdatedAt = string;
export type ActorUserId = string;
export type Transfers = OwnershipTransferResource[];

export interface OwnershipTransferResponse {
  transfers: Transfers;
}
export interface OwnershipTransferResource {
  transfer_id: TransferId;
  resource_type: ResourceType;
  resource_id: ResourceId;
  resource_name?: ResourceName;
  source_user_id: SourceUserId;
  target_user_id: TargetUserId;
  requested_at: RequestedAt;
  updated_at: UpdatedAt;
  actor_user_id?: ActorUserId;
}
