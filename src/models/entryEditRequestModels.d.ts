/* Created by scripts/generate_models.sh */

export type Path = string;
export type ArchiveChangeAction = "upsert" | "remove";
export type Changes = ArchiveChange[];

export interface EntryEdit {
  changes: Changes;
}
export interface ArchiveChange {
  path: Path;
  new_value?: unknown;
  action?: ArchiveChangeAction;
}
