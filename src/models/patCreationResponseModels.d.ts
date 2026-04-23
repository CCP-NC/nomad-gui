/* Created by scripts/generate_models.sh */

export type Id = string;
export type Name = string;
export type Scopes = string[];
export type Description = string;
export type Revoked = boolean;
export type CreatedAt = string;
export type ExpiredAt = string;
export type LastUsedAt = string;
export type RawToken = string;

/**
 * Returned ONLY upon creation or rotation.
 */
export interface PATCreationResponse {
  pat: PATResponse;
  raw_token: RawToken;
}
/**
 * Standard representation of a token (safe to return to user).
 */
export interface PATResponse {
  id: Id;
  name: Name;
  scopes: Scopes;
  description?: Description;
  revoked: Revoked;
  created_at: CreatedAt;
  expired_at?: ExpiredAt;
  last_used_at?: LastUsedAt;
}
