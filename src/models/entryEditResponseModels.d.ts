/* Created by scripts/generate_models.sh */

export type Path = string;
export type ArchiveChangeAction = "upsert" | "remove";
export type Changes = ArchiveChange[];
export type EntryId = string;

export interface EntryEditResponse {
  changes: Changes;
  entry_id: EntryId;
}
export interface ArchiveChange {
  path: Path;
  new_value?: unknown;
  action?: ArchiveChangeAction;
}
