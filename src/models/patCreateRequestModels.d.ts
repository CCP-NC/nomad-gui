/* Created by scripts/generate_models.sh */

export type Name = string;
export type Scopes = string[];
export type Description = string;
export type ExpiresInDays = number;

/**
 * Payload for creating a new token.
 */
export interface PATCreateRequest {
  metadata: PATMetadata;
  expires_in_days?: ExpiresInDays;
}
/**
 * Holds all user-defined, copyable properties of a token.
 */
export interface PATMetadata {
  name: Name;
  scopes: Scopes;
  description?: Description;
}
