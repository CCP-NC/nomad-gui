/* eslint-disable */
/* Created by scripts/generate_models.sh */

/**
 * Response action by target user: accept or refuse.
 */
export type Action = "accept" | "refuse";

export interface OwnershipTransferRespondRequest {
  action: Action;
}
