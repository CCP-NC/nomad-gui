/* eslint-disable */
/* Created by scripts/generate_models.sh */

export type TransferId = string;
export type ResourceType = string;
export type ResourceId = string;
export type Result = {};

export interface OwnershipTransferActionResponse {
  transfer_id: TransferId;
  resource_type: ResourceType;
  resource_id?: ResourceId;
  result?: Result;
}
