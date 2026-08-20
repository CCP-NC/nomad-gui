/**
 * This file contains constants used throughout the application. Helps with the fast
 * refresh limitation that only allows the export of components from files.
 */
export const mainMenuCollapsedWidth = 64 // Width of the collapsed main menu (icons only)
export const mainMenuExpandedWidth = 240 // Width of the expanded main menu (icons + labels)
export const navigationWidth = 390 // Width of the navigation column

/**
 * The widths a side drawer may have.
 * Below the `sm` breakpoint every drawer becomes full width, see `PageDrawer`.
 */
export const drawerWidths = {
  /** The default. Navigation, detail and preview content. */
  standard: 600,
  /** Content that needs the room, e.g. the interactive HDF5 viewer. */
  wide: 800,
} as const

export type DrawerWidth = (typeof drawerWidths)[keyof typeof drawerWidths]
